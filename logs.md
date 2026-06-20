# DaakChain Development Logs

---
### *Chronological record of the v1.0.0 build process*

## Session 1: The Foundation
*Goal: Set up the core architecture, backend, and database blueprints.*

- **[Init]** Created the three main directories: `frontend`, `backend`, and `database`.
- **[Backend]** Initialized Node.js project. Installed `express`, `cors`, `dotenv`, and `@google/genai`.
- **[Backend]** Built the foundational `server.js` file with basic routing and middleware.
- **[AI Integration]** Configured the Google Gemini AI route (`/api/parse-message`) to accept raw Hinglish text and force the LLM to output structured JSON data (event_type, product, quantity, location).
- **[Database]** Wrote the `schema.sql` blueprint, designing the `supply_events` table with strict data types and auto-incrementing timestamps.

---

## Session 2: The Frontend & The Bridges
*Goal: Build the UI, connect the database, and integrate the Twilio WhatsApp bridge.*

- **[17:38]** Scaffolded the React frontend using Vite (`npx create-vite`).
- **[17:54]** Stripped out Vite's default boilerplate. Replaced it with a clean `App.jsx` skeleton to build our own UI from scratch.
- **[18:00 - 21:50]** Built the UI line-by-line using Vanilla CSS. Set up a deep forest-green dark mode aesthetic (`#0f2a10`). Built the Flexbox layout, the top Navigation Bar, and the HTML/CSS for a static "Event Card".
- **[01:31]** **The DB Bridge:** Installed `mysql2` to support modern `async/await` connection pooling.
- **[01:37]** Secured local database credentials by moving them into a hidden `.env` file.
- **[01:46]** Updated `server.js` to insert the parsed Gemini JSON directly into MySQL using prepared statements (`VALUES (?, ?, ?)`) to prevent SQL injection. Fixed syntax errors (missing commas and brackets).
- **[02:04]** **The Full-Stack Bridge:** Built a new `GET /api/events` route in the backend to serve data to the dashboard.
- **[02:41]** Implemented React Hooks (`useState`, `useEffect`) in `App.jsx` to fetch the live data from the backend.
- **[02:46]** Replaced the hardcoded HTML card with an `events.map()` loop to automatically generate UI components based on the live database array.
- **[02:59]** Realized the database blueprint had never been physically executed! Ran `mysql -u root -p < database\schema.sql` to formally construct the table.
- **[03:00]** **End-to-End Test 1:** Fired a fake cURL request. The Node server caught it, Gemini parsed it, MySQL saved it, and React displayed it instantly.
- **[03:06]** **The WhatsApp Bridge:** Configured Express middleware (`express.urlencoded`) to understand Twilio's incoming webhooks.
- **[03:07]** Switched the server response from JSON to TwiML (XML) so Twilio could automatically text the worker back a confirmation message.
- **[03:19]** Exposed the local computer to the public internet using `localtunnel` (`npx localtunnel --port 5000`) and connected it to the Twilio Sandbox.
- **[03:31]** **Debugging:** Encountered a `Column 'event_type' cannot be null` database crash.
- **[03:37]** Discovered the bug: JavaScript is case-sensitive! Twilio sends `req.body.Body` (capital B), but the code was looking for `req.body.body` (lowercase b), causing Gemini to parse an empty string. Fixed the bug.
- **[03:41]** **End-to-End Test 2:** Sent a text from a physical mobile phone. Twilio received it, Gemini parsed it, MySQL logged it, and the dashboard displayed it. **v1.0.0 functionality complete.**

---

## Session 3: Documentation & Release
*Goal: Clean up the codebase, write documentation, and initialize version control.*

- **[23:57]** Restructured `App.jsx`, `main.jsx`, `index.css`, and `App.css` using `// BLOCK:` comments for maximum architectural readability.
- **[00:29]** Renamed `App.jsx` to `dashboard.jsx` and modularized `App.css` to `dashboard.css`.
- **[00:48]** Learned how JSX implicit returns work and resolved syntax errors caused by improper JSX comment placements `{/* */}` inside `.map()`.
- **[01:18 - 01:26]** Wrote comprehensive, professional `README.md` architectural documents for all three individual directories (`frontend`, `backend`, `database`), plus "How to Run Locally" instructions in the root README.
- **[01:30]** **Security Check:** Created a `.gitignore` file to permanently hide `node_modules` and the `.env` secret keys.
- **[01:42]** **Version Control:** Initialized Git. Staged all files. Locked in the timeline with `git commit -m "init: unreleased local build of DaakChain v1.0.0"` and tagged it with `git tag v1.0.0`.
