// CARDINAL BACKEND SOURCE CODE FOR DAAKCHAIN

// BLOCK: importing essential packages
import mysql from 'mysql2/promise';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { createServer } from 'http';
import { Server } from 'socket.io';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "*", // connection to react frontend
        methods: ["GET", "POST"]
    }
});

// BLOCK: WebSocket connection handler (secured)
io.on('connection', (socket) => {
    console.log('🟢 New dashboard connected:', socket.id);

    socket.on('joinCompany', (token) => {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'discrete_key');

            socket.join(`company_${decoded.companyId}`);
            console.log(`🔒 Dashboard ${socket.id} securely authenticated to: company_${decoded.companyId}`);
        } catch (err) {
            console.log(`🚨 Ghost Token detected! Disconnecting intruder ${socket.id}`)
            socket.disconnect();
        }
    });
});
const PORT = process.env.PORT || 5000;

// BLOCK: gemini AI initialisation
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// BLOCK: database connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

// BLOCK: middleware functions
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// BLOCK: basic route
app.get('/', (req, res) => {
    res.send('✅ dc-backend is live!');
});

// BLOCK: gemini route testing
app.post('/api/parse-message', async (req, res) => {
    try {
        // BLOCK: webhook spoofing firewall
        const expectedSecret = process.env.TWILIO_WEBHOOK_SECRET || 'secret_key';
        if (req.query.secret !== expectedSecret) {
            console.warn("CRITICAL ALERT: Blocked unauthorized webhook injection attempt!");
            return res.type('text/xml').send('<Response></Response>');
        }
        
        const rawMessage = req.body.Body || req.body.message;

        // BLOCK: api drain firewall
        if (!rawMessage || rawMessage.trim() === '') {
            console.log("Rejected empty payload to save AI credits.");
            return res.type('text/xml').send('<Response></Response>');
        }

        const incomingNumber = req.body.From;
        
        // BLOCK: identifying the worker on whatsapp via caller ID
        if (!incomingNumber) {
            console.log("Rejected payload with missing sender phone number.");
            return res.type('text/xml').send('<Response></Response>');
        }
        const [workers] = await pool.query('SELECT * FROM workers WHERE phone_number = ?', [incomingNumber]);
        
        if (workers.length === 0) {
            console.log("Rejected unregistered phone number:", incomingNumber);
            return res.type('text/xml').send(`
                <Response>
                    <Message>❌ Unauthorised: This phone number is not registered to any distributor registered on DaakChain. Kindly contact your manager.</Message>
                </Response>
                `);
        }

        const workerId = workers[0].id;
        const companyId = workers[0].company_id;
        const workerCity = workers[0].city || "Unknown";

        const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: `This message is from a supply worker stationed in ${workerCity}.
            Extract supply chain event details from this message : "${rawMessage}".
            Respond ONLY with a valid JSON object containing these exact keys: event_type, product, quantity, unit, location, status, lat, lng.
            For 'lat' and 'lng', intelligently estimate the GPS coordinates of the location. Use the worker's city ("${workerCity}") to figure
            out the geographic context if the location is vague (like "Sector 3"). If you absolutely cannot determine it, return null.` // NOTE: prompt has to be restructured in future to map Store IDs
        });

        console.log("GEMINI RAW OUTPUT:", response.text);
        
        // BLOCK: sanitizing LLM output to remove any accidental Markdown formatting
        const cleanJsonString = response.text.replace(/```json/gi, '').replace(/```/g, '').trim();
        let eventData;

        try {
            eventData = JSON.parse(cleanJsonString);
        } catch (parseError) {
            console.error("LLM Hallucination Detected! Non-JSON output:", cleanJsonString);

            const hallucinationTwiml = `
                <Response>
                    <Message>My sincere apologies, I could not understand the format. Can you please make sure you explcitly mention the quantity, product and location?</Message>
                </Response>
            `;
            return res.type('text/xml').send(hallucinationTwiml);
        }

        // BLOCK: strict database safety firewall
        const isMissing = (val) => !val || String(val).toLowerCase() === "null";

        if (isMissing(eventData.event_type) || isMissing(eventData.product) || isMissing(eventData.quantity) || isMissing(eventData.location)) {
            console.log("LLM failed to extract all required fields. Rejecting database entry.");

            const errorTwiml = `
                <Response>
                    <Message>Sorry, I couldn't catch all the details. Please make sure to include what you did, the quantity, the product, and the location.</Message>
                </Response>
            `;
            return res.type('text/xml').send(errorTwiml);
        }

        const parsedQuantity = parseInt(eventData.quantity, 10); // casts quantity to integer explicitly to prevent whitespace coercion

        if (isNaN(parsedQuantity)) {
            console.log("Rejecting a non-numeric quantity returned by LLM to prevent SQL crash.");

            const typeErrorTwiml = `
                <Response>
                    <Message>Sorry, I need an exact number for the quantity. Please try again with numerical values (e.g., "5 units").</Message>
                </Response>
            `;
            return res.type('text/xml').send(typeErrorTwiml);
        }
        
        // BLOCK: saving events to the database with the company and workers IDs attached
        const sqlQuery = `INSERT INTO supply_events (company_id, worker_id, event_type, product, quantity, unit, location, status, lat, lng) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        await pool.execute(sqlQuery, [
            companyId, 
            workerId, 
            eventData.event_type, 
            eventData.product, 
            parsedQuantity, // using a sanitized integer here 
            eventData.unit || null, 
            eventData.location, 
            eventData.status || null,
            eventData.lat || null,
            eventData.lng || null,
        ]);
        io.to(`company_${companyId}`).emit('newEvent');
        const replyText = `✅ Logged: ${eventData.quantity} ${eventData.unit} of ${eventData.product} to ${eventData.location}`;
        res.type('text/xml').send(`<Response><Message>${replyText}</Message></Response>`);
    }   catch (error) {
        console.error("CRITICAL SERVER ERROR", error);
        const systemErrorTwiml = `
        <Response>
            <Message>❌ System Error: We couldn't log your event. Our servers might be down. Please try again in 5 minutes.</Message>
        </Response>
        `;
        res.type('text/xml').status(500).send(systemErrorTwiml);
    }
});

// BLOCK: authentication routes
app.post('/api/auth/register', async (req, res) => {
    try {
        const { companyName, username, password } = req.body;
        
        // BLOCK: input validation firewall
        if (!companyName || !username || !password || 
            String(companyName).trim() === '' || String(username).trim() === '' || String(password).trim() === '') {

            return res.status(400).json({
                error: 'Missing required fields. You must provide a companyName, username and password.'
            });
        }

        if (password.length < 6 || password.length > 30) {
            return res.status(400).json({
                error: 'Security Alert: Password must be between 6 and 30 characters long.'
            });
        }

        const [existing] = await pool.query('SELECT * FROM managers WHERE username = ?', [username]);
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Username is already taken!'});
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const [companyResult] = await pool.query('INSERT INTO companies (name) VALUES (?)', [companyName]);
        const companyId = companyResult.insertId;

        await pool.query('INSERT INTO managers (company_id, username, password_hash) VALUES (?, ?, ?)',
            [companyId, username, hashedPassword]
        );

        const token = jwt.sign(
            { companyId: companyId, username: username },
            process.env.JWT_SECRET || 'discrete_key',
            { expiresIn: '24h' }
        );

        res.status(201).json({ message: 'Registration successful!', token: token });

    } catch (error) {
        console.error("Registration Error:", error);
        res.status(500).json({ error: 'Failed to register your company.'});
    }
});

// BLOCK: login logic
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // BLOCK: input validation firewall
        if (!username || !password || 
            String(username).trim() === '' || String(password).trim() === '') {

            return res.status(400).json({
                error: 'Missing required fields. Please provide both username and password.'
            });
        }

        if (password.length > 30) {
            return res.status(400).json({
                error: "Security Alert: Entered password exceeds maximum allowed limit of 30 characters."
            })
        }

        const [managers] = await pool.query('SELECT * FROM managers WHERE username = ?', [username]);

        const manager = managers[0];

        const dummyHash = "$2b$10$Ep9.3Q.EIt6I2M8oE3/wU.S6Y16c87H27XgQd2u/4p1B1kQJ6i0aK"; // dummy bcrpyt hash to consume CPU time if prompted user does not exist
        const hashToCompare = manager ? manager.password_hash : dummyHash;

        const validPassword = await bcrypt.compare(password, hashToCompare);

        if (!manager || !validPassword) {
            return res.status(401).json({ error: 'Invalid username or password'});
        }

        const token = jwt.sign(
            { companyId: manager.company_id, username: manager.username },
            process.env.JWT_SECRET || 'discrete_key',
            { expiresIn: '24h' }
        );

        res.json({ message: 'Login successful!', token: token });
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ error: 'Failed to log in.' });
    }
});

// BLOCK: fetching events route
app.get('/api/events', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Missing digital passport' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'discrete_key');
        const managerCompanyId = decoded.companyId;
        const [rows] = await pool.query(
            'SELECT * FROM supply_events WHERE company_id = ? ORDER BY created_at DESC LIMIT 100',
            [managerCompanyId]
        );
        res.json(rows);
    } catch (error) {
        console.error("Auth/Fetch Error:", error);
        res.status(401).json({ error: 'Invalid token or failed to fetch events' });
    }
});

// BLOCK: fetching workers route
app.get('/api/workers', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer')) {
            return res.status(401).json({ error: 'Missing digital passport'});
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'discrete_key');

        // Only fetches workers that belong to this manager's company
        const [rows] = await pool.query(
            'SELECT * FROM workers WHERE company_id = ? ORDER BY created_at DESC',
            [decoded.companyId]
        );
        res.json(rows);
    } catch (error) {
        console.error("Worker Fetch Error:", error);
        res.status(401).json({ error: 'Failed to fetch workers' });
    }
});

// BLOCK: registering a new worker route
app.post('/api/workers', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Missing digital passport' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'discrete_key');

        const { name, city, phone_number } = req.body;

        if (!name || !city || !phone_number) {
            return res.status(400).json({ error: 'Please provide name, city and phone number.' });
        }

        // FIREWALL: strict geographical validation for AI context
        let sanitizedCity = city.trim();
        const invalidCities = ['null', 'none', 'unknown', 'n/a', 'na'];
        if (invalidCities.includes(sanitizedCity.toLowerCase()) || sanitizedCity.length < 3) {
            return res.status(400).json({ error: 'Please provide a valid Indian city, town, or village name.' });
        }

        if (!sanitizedCity.toLowerCase().includes('india')) {
            sanitizedCity += ', India';
        }

        let formattedNumber = phone_number.trim();
        if (!formattedNumber.startsWith('whatsapp:')) {
            formattedNumber = `whatsapp:${formattedNumber}`;
        }

        // FIREWALL: prevention of duplicate numbers from being registered
        const [existing] = await pool.query('SELECT id FROM workers WHERE phone_number = ?', [formattedNumber]);
        if (existing.length > 0) {
            return res.status(400).json({ error: 'ALERT: Duplicate phone number detected! '})
        }

        await pool.execute(

            'INSERT INTO workers (company_id, name, city, phone_number) VALUES (?, ?, ?, ?)',
            [decoded.companyId, name, sanitizedCity, formattedNumber]
        );

        res.json({ message: 'Worker succesfully registered!' });
    } catch (error) {
        console.error("Registration Error:", error);
        res.status(500).json({ error: 'Failed to register worker.' });
    }
});

app.delete('/api/workers/:id', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Missing digital passport' });
        }
        const token = authHeader.split(' ')[1];
        const decoded  = jwt.verify(token, process.env.JWT_SECRET || 'discrete_key');

        const workerId = req.params.id;

        // FIREWALL: ensures the worker being deleted belongs to the company in session
        const [result] = await pool.execute(
            'DELETE FROM workers WHERE id = ? AND company_id = ?',
            [workerId, decoded.companyId]
        );

        if (result.affectedRows === 0) {
            return res.status(403).json({ error: 'Unauthorized attempt to delete the worker or worker is not found'});
        }

        res.json({ message: 'Worker successfully removed from the active fleet.' });
    } catch (error) {
        console.error("Worker Removal Error:", error);
        res.status(500).json({ error: 'Failed to remove worker from the fleet!'});
    }
});

// BLOCK: middleware handling global error
app.use((err, req, res, next) => {
    // intercepting native Express JSON parsing crashes before HTML stack traces leaks
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        console.error("CRITICAL ALERT: Malformed JSON payload attack blocked!");
        return res.status(400).json({ error: 'Invalid JSON payload structure.'});
    }
    next();
});

// BLOCK: server initialisation
httpServer.listen(PORT, () => {
    console.log(`The server is running on port ${PORT}`)
});