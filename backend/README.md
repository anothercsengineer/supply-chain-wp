# DaakChain — Backend Architecture
### *The AI Processing Engine & Webhook Receiver*

---

## 1. Overview
This directory contains the **Node.js/Express Server**. It acts as the central brain of DaakChain, sitting between the worker's WhatsApp interface, the Gemini AI engine, the MySQL database, and the React frontend.

---

## 2. Technology Stack
- **Runtime:** Node.js
- **Framework:** Express.js
- **AI Integration:** `@google/genai` (Gemini 3.5 Flash)
- **Database Driver:** `mysql2/promise` (For async/await connection pooling)
- **Environment Management:** `dotenv`
- **Security/Middleware:** `cors`, `express.json`, `express.urlencoded`

---

## 3. Core Responsibilities

### A. The Twilio Webhook (`POST /api/parse-message`)
When a delivery worker sends a WhatsApp message, Twilio forwards the raw `application/x-www-form-urlencoded` payload to this route.
1. The route catches the message body.
2. It sends the unstructured Hinglish text to **Google Gemini**.
3. Gemini processes the text using a strict prompt and returns a clean, structured JSON object.
4. The route securely injects this JSON into the MySQL database using prepared SQL statements (to prevent SQL injection).
5. Finally, it responds to Twilio with **TwiML (XML)**, triggering an automatic WhatsApp confirmation text back to the worker.

### B. The Frontend API (`GET /api/events`)
This route serves the React dashboard. When hit, it queries the MySQL connection pool for all supply chain events (ordered by most recent) and serves them as a standard JSON array.

---

## 4. Security Philosophy
- **No Hardcoded Credentials:** All database passwords and API keys are strictly kept in the `.env` file, which is protected by `.gitignore`.
- **Connection Pooling:** Instead of opening and closing vulnerable, slow connections for every message, the server maintains a secure, optimized pool of MySQL connections ready to handle high volumes of simultaneous incoming texts.
