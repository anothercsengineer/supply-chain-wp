### DaakChain Development Logs

---
# *Chronological record of the v1.0.0 build process*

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

---

# *Chronological record of the v1.0.1 patch cycle*

## Session 4: The v1.0.1 Patch Cycle
*Goal: Polish the UI, eliminate architectural edge cases, and completely bulletproof the backend against crashes.*

- **[02:22]** **UI Polish:** Implemented 3-second auto-polling (`setInterval`) so the React dashboard constantly refreshes with live data. Added a `// TODO` for future WebSocket scaling.
- **[02:56]** **Backend Firewall:** Added an `if (!eventData.event_type)` check to intercept failed AI parses *before* they touch the MySQL database, preventing a fatal crash.
- **[03:16]** **UI Polish:** Created an `isError` React state and built a bright red UI banner that dynamically appears if the Node server goes offline.
- **[03:40]** **UI Polish:** Built a custom JavaScript timestamp formatter that dynamically converts raw ISO dates into highly readable "Today at X:XX PM" or "Yesterday at X:XX AM" strings.
- **[03:45]** **Database Scale Patch:** Appended `LIMIT 100` to the SQL query to prevent an infinite memory loop in case the table grows to millions of rows.
- **[03:58]** **UI Polish:** Added an `isLoading` React state to prevent the "Waiting for events" text from flashing glitchily during the initial server fetch.
- **[04:07]** **Backend TwiML Fallback:** Replaced the generic JSON crash response with a raw TwiML XML response, ensuring the worker receives a professional text message even if the database catastrophically fails.
- **[04:14]** **React Keys:** Swapped the anti-pattern `key={index}` to the database-driven `key={event.id}` to guarantee smooth, glitch-free UI updates.
- **[04:19]** **Expanded Firewall:** Upgraded the Backend Firewall to check all `NOT NULL` fields (product, quantity, location) so it tells the worker exactly what detail they missed.
- **[04:25]** **AI Scrubber:** Built a `.replace()` regex pipeline to automatically strip rogue Markdown syntax (like ````json`) out of the Gemini output before parsing it, solving the most common LLM crash vector.
- **[04:33]** **Cloud Deployment Prep:** Created a `.env` file in the frontend to house `VITE_API_URL` and implemented `import.meta.env`, severing the hardcoded `localhost:5000` link. Added it to `.gitignore` to secure future keys.

---

# *Chronological record of the v1.1.0 minor update cycle*

## Session 5: The Multi-Tenant Vault
*Goal: Evolve the single-tenant prototype into a secure, multi-company SaaS architecture.*

- **[11:40]** **Database Redesign:** Rebuilt the MySQL schema from the ground up. Created `companies`, `managers`, and `workers` tables using `ON DELETE CASCADE` constraints to enforce strict data isolation.
- **[14:53]** **Backend Authentication:** Implemented military-grade `bcrypt` password hashing and `jsonwebtoken` (JWT) "digital passports" for secure manager registration and login sessions.
- **[16:35]** **Frontend Routing:** Installed `react-router-dom` to build a secure vault. Created a pristine, dark-mode Login screen and locked the main dashboard behind a JWT verification check.
- **[18:06]** **Twilio Worker Link:** Upgraded the `/parse-message` route to read Twilio Caller ID (`req.body.From`), dynamically verifying worker identity and instantly routing supply events to the exact company they belong to.

---

# *Chronological record of the v1.1.1 patch cycle*

## Session 6: Database Expansion & Security Hotfixes
*Goal: Expand database constraints to support Twilio caller ID routing, address critical security loopholes, resolve frontend memory leaks, and add missing functional mechanisms.*

- **[18:27]** **Database Schema Expansion:** Caught a critical database constraint limit where `VARCHAR(20)` was too short for the 21-character Twilio `whatsapp:+` prefix, and successfully expanded the `phone_number` capacity.
- **[21:47]** **Frontend Door Mechanism:** Added a logout button to the dashboard to allow secure local storage clearing and redirection.
- **[22:18]** **Frontend Polling Leak:** Patched a critical React memory leak where the 3-second data fetch loop would continue running in the background even after a forced logout.
- **[22:39]** **Backend Validation Firewall:** Protected the `/api/auth/register` route from null-value 500 server crashes by enforcing strict payload checks before engaging bcrypt hashing.

---

# *Chronological record of the v1.1.2 patch cycle*

## Session 7: Edge-Case Bulletproofing
*Goal: Harden the login mechanics against server crashes, brute-force empty payloads, and UX friction.*

- **[23:00]** **Backend Login Firewall:** Fortified the `/api/auth/login` route with an input validation check to prevent fatal `bcrypt` crashes when receiving empty payloads.
- **[23:08]** **Ghost Error Vanishing:** Upgraded the React `onChange` hooks in `login.jsx` to instantly clear UI error banners the millisecond a manager begins correcting a typo.
- **[23:45]** **The JSON Death Trap:** Built a `content-type` header check to gracefully intercept catastrophic Node backend failures (502 HTML pages) before they freeze the React frontend.

---

# *Chronological record of the v1.1.3 patch cycle*

## Session 8: Deep System Optimization
*Goal: Eradicate race conditions and secure the database bridge against edge-case undefined variables.*

- **[23:58]** **The AI Undefined Fallback:** Fortified the MySQL `INSERT` statement in the backend to gracefully handle missing LLM keys by explicitly falling back to `NULL`, preventing fatal `mysql2` crashes.
- **[00:04]** **Stampede Prevention Engine:** Completely rewrote the frontend auto-polling engine. Replaced the rigid `setInterval` loop with a recursive, mount-aware `setTimeout` sequence to definitively eliminate overlapping network requests and memory leaks.

---

# *Chronological record of the v1.1.4 patch cycle*

## Session 9: The Silent Failures
*Goal: Intercept hidden unmounted-state memory leaks and protect the core AI parsing sequence from LLM hallucinations.*

- **[01:31]** **AI Hallucination Trap:** Isolated the `JSON.parse` execution in `server.js` within a micro `try...catch` block. This prevents the Node server from fatally crashing when Gemini outputs conversational text instead of strict JSON, allowing for graceful Twilio XML fallback responses.
- **[01:43]** **Unmounted State Protection:** Wrapped all asynchronous React state updates (`setEvents`, `setIsError`) in `dashboard.jsx` inside an `isMounted` flag. This cleanly discards network responses that arrive *after* a user has logged out, eliminating the dreaded React "unmounted component" memory leak.

---

# *Chronological record of the v1.1.5 patch cycle*

## Session 10: Deep Architectural Hardening
*Goal: Secure the backend against edge-case cost drains and strictly enforce cryptographic requirements.*

- **[01:55]** **API Drain Firewall:** Implemented a strict payload check at the root of the Twilio webhook to intercept empty inputs before they trigger Google Gemini, saving computational resources and preventing API credit drain.
- **[02:04]** **Cryptographic Entropy Enforcement:** Added a strict 6-character minimum complexity requirement to the `/api/auth/register` route to ensure all hashed passwords maintain sufficient entropy to withstand brute-force attacks.

---

# *Chronological record of the v1.1.6 patch cycle*

## Session 11: The Final Edge Cases
*Goal: Eradicate invisible database ghosting and protect the Twilio production logs from error overflow.*

- **[02:10]** **Invisible Credentials Exploit:** Hardened the Registration and Login firewalls with aggressive `.trim()` checks, ensuring that malicious actors cannot register ghost administrators using whitespace-only strings or bypass the 6-character cryptographic minimum.
- **[02:15]** **Webhook Log Overflow Prevention:** Replaced the 400 JSON rejection payloads in the `/api/parse-message` route with silent `TwiML` XML read receipts (`<Response></Response>`). This prevents Twilio from experiencing parsing crashes and overflowing the production error logs with `11200 HTTP Retrieval Failures` when the backend blocks rogue bot traffic.

---

# *Chronological record of the v1.1.7 patch cycle*

## Session 12: Absolute Backend Fortification
*Goal: Neutralize catastrophic Denial of Service vectors and secure the SQL database against LLM type-mismatches.*

- **[02:26]** **Bcrypt DDoS Neutralization:** Enforced a strict 30-character maximum ceiling on all password inputs within the authentication routes. This mathematically eliminates the possibility of CPU-saturation Denial of Service attacks caused by artificially inflated hash comparison cycles.
- **[02:30]** **SQL Type-Mismatch Firewall:** Installed an `isNaN()` validation layer immediately after the LLM payload extraction. This protects the MySQL `quantity` integer column from fatal `Data truncation` crashes caused by linguistic LLM hallucinations (e.g., parsing "A few" instead of "5").

---

# *Chronological record of the v1.1.8 patch cycle*

## Session 13: The Mariana Trench (Zero-Day & V8 Hardening)
*Goal: Neutralize cryptographic timing attacks, eliminate zero-day spoofing vectors, and patch microscopic JavaScript V8 engine quirks.*

- **[02:46]** **Orphaned Data Prevention:** Reordered the registration execution flow in `server.js` to process the CPU-intensive `bcrypt` hash *before* executing the `companies` database insertion. This guarantees that if the cryptographic sequence fails, the database remains pristine and free of orphaned or dangling rows.
- **[02:52]** **JSON Death Trap II:** Installed a rigorous `content-type` header firewall into the `dashboard.jsx` auto-polling engine. This intercepts 502 HTML pages and Vite fallback responses before they reach the React JSON parser, preventing fatal `Unexpected token < in JSON` crashes and ensuring graceful degradation to the "Connection Lost" state.
- **[02:54]** **Webhook Spoofing Firewall:** Locked down the `/api/parse-message` route by requiring a strict URL query secret. This prevents malicious actors from injecting fake supply chain events into the database by spoofing worker phone numbers.
- **[02:59]** **Cryptographic Timing Attack Prevention:** Rewrote the `/api/auth/login` logic to execute a dummy `bcrypt.compare` operation against a static hash when a requested username does not exist in the database. This ensures that all failed logins consume the exact same CPU time, mathematically blinding hackers attempting User Enumeration timing attacks.
- **[03:13]** **Express Middleware Crash Firewall:** Installed a global error-handling middleware at the base of the routing engine. This intercepts native `SyntaxError` crashes caused by syntactically invalid JSON payloads, preventing the backend from exposing internal HTML stack traces and returning a secure JSON error instead.
- **[03:18]** **Whitespace Integer Coercion:** Refactored the `quantity` LLM extraction logic to enforce strict integer casting (`parseInt`). This defeats a bizarre JavaScript quirk where `isNaN(" ")` evaluates to `false`, intercepting hallucinated whitespace before it triggers a fatal `Data truncation` MySQL crash.

---

# *Chronological record of the v1.2.0 feature update cycle*

## Session 14: Real-Time Architecture & Geolocation
*Goal: Evolve the dashboard from a static table into a real-time, zero-latency supply chain command center.*

- **[23:15]** **WebSocket Engine:** Replaced the legacy 3-second HTTP polling loop with a persistent Socket.io tunnel. The backend now instantly pushes `newEvent` signals directly to the frontend the millisecond a Twilio webhook completes database insertion.
- **[00:11]** **Secure Multi-Tenant Broadcasting:** Structured the WebSocket server to assign connected dashboards to isolated `company_ID` rooms. The frontend locally decodes its JWT digital passport to request its specific room, ensuring companies only receive real-time signals for their own supply events.
- **[01:12]** **Database Geolocation Anchor:** Expanded the `supply_events` SQL schema with high-precision `DECIMAL(10,8)` columns for `lat` and `lng`. Additionally, injected a `city` column into the `workers` table to serve as a geographical anchor.
- **[01:29]** **AI Geolocation Context Engine:** Restructured the `/api/parse-message` execution flow to fetch the worker's assigned `city` *before* invoking the LLM. Injected this city into the Gemini prompt, allowing the AI to flawlessly estimate exact GPS coordinates for extremely vague, hyper-local locations (e.g., "Station godown" -> Bardhaman Railway Station).
- **[01:43]** **Live Map UI:** Integrated `react-leaflet` into the React dashboard, splitting the layout into a 2-column event feed and dark-mode CartoDB map. The map listens to the WebSocket engine and plots dynamic delivery pins across India in real-time.

## Session 15: Fleet Management
*Goal: Build a secure, user-friendly frontend portal to manage AI-tracked delivery agents.*

- **[23:13]** **Worker Onboarding API:** Built the `/api/workers` backend routes securely behind the JWT digital passport firewall. This prevents unauthorized users from extracting fleet data and blocks duplicate WhatsApp numbers from crashing the database during insertion.
- **[00:24]** **Worker Management Portal:** Engineered a custom matrix-themed React UI (`workers.jsx`) allowing managers to visually register new delivery agents. Instantly synchronizes with the MySQL database and securely injects geographical anchor data for the AI engine.

---

# *Chronological record of the v1.2.1 patch cycle*

## Session 16: Security & Edge Cases
*Goal: Neutralize ghost tokens and de-provision fired workers.*

- **[23:05]** **Fired Worker De-provisioning:** Added a `DELETE /api/workers/:id` route to revoke WhatsApp access for terminated workers. Leveraged MySQL's `ON DELETE SET NULL` constraint to securely erase the worker from the active fleet while preserving their historical delivery events in the main ledger.
- **[01:05]** **WebSocket Ghost Token Exploit:** Patched a severe vulnerability where the `joinCompany` Socket.io event blindly trusted frontend integer payloads. The backend now demands the encrypted JWT passport, mathematically verifies its signature and expiration, and extracts the `companyId` securely. Intruders with forged or expired tokens are immediately disconnected.
- **[01:42]** **Unknown City AI Hallucination Trap:** Enforced strict geographical validation during worker registration to reject vague or null city names, forcefully appending a national context (', India') before insertion. This guarantees the Gemini Geolocation engine will never hallucinate coordinates outside of the operational region.

---

# *Chronological record of the v2.0.0 major update cycle*

## Session 17: Enterprise Landing Page & Routing Overhaul
*Goal: Launch a full enterprise marketing landing page at `/` while cleanly isolating authenticated manager portals and replacing all placeholder fintech copy with Indian road logistics terminology.*

- **[Routing]** Restructured client-side routes in `main.jsx`: mounted the public enterprise showcase landing page at `/`, isolated manager authentication at `/login`, and preserved `/dashboard` and `/workers` behind JWT verification.
- **[Typography & Tokens]** Standardized the design system in `landing.css` using `Onest` and `JetBrains Mono` typography and the strict DaakChain palette (`#FFFFFF`, `#012F13`, `#8BC53D`, `#E2F0CC`, and `#00E5FF` electric blue accents), equalizing vertical seams across all sections.
- **[Nav & Hero]** Built `nav.jsx` (static initial navbar transitioning to a sticky floating navbar past the dashboard card, with boxy `10px` radius buttons and `#0A632E` hover) and `hero.jsx` backed by `halftoneField.jsx` — an OGL GPU WebGL dual-flank halftone dot wavefield with electric blue cursor wake swell.
- **[Interactive Dashboard Preview]** Built `dashboardCard.jsx` with a scroll-linked 3D flip-up tilt, animated KPIs (`countUp.jsx`), stretched left metrics column, aligned top headers, borderless translucent chips, interactive `3M` / `YTD` / `1Y` spline chart with tooltip callout, and segmented allocation bar.
- **[Rules Bento Grid]** Built `rulesBento.jsx` as a 5-card asymmetric grid featuring a vertical emerald floor-bar chart, 7-day sweep strip (`#0A632E` past pills), `odometer.jsx` turnaround counter, `<10s` electric blue active node, silk `lightStreaks.jsx` curves, and dual-approver workflow.
- **[Instruments & Deployment Cockpit]** Built `instrumentsGrid.jsx` (3 cards with procedural `halftoneGlyph.jsx` visuals and metric odometers) and `gettingStarted.jsx` (dark inset rounded timeline panel with optically centered pill label, glass-matched duration tags, and dual-corner silk `lightStreaks.jsx`).
- **[Situations, Security & Pricing]** Built `situations.jsx` (3 Indian road logistics use cases: depot expansion bar ladder, festive surge chart, monsoon reroute timeline) and `securityPricing.jsx` (3D flip-up security card with bobbing 3x3 isometric vault cube, pricing odometer countdowns, borderless pills, and `#0A632E` + `#00E5FF` dashboard-matched pill progress bars).
- **[Newsletter & Footer]** Built `newsletter.jsx` (continuous white sheet with rounded `36px` bottom corners, 2-line `44px` heading, spaced `22x22` dot grid, 3D tilted emerald envelope with white-ring `DC` seal, and flip-up tilt) and `footer.jsx` (2-column link directory, social buttons, legal row, and giant bottom-bleeding `DaakChain` wordmark).
- **[Domain Copy]** Replaced all residual placeholder copy, metrics, charts, and disclaimers with authentic Indian FMCG/pharma road logistics and enterprise dispatch terminology.

## Session 18: Visual Fidelity, Motion Polish & Smooth Scroll
*Goal: Dial in micro-interactions, footer curtain physics, modal states, smooth inertial scrolling, and pixel-level alignment across the entire landing page.*

- **[Streaks]** Reversed the right-side `'panel-corners'` Bezier sweep in `lightStreaks.jsx` (`(rx1, ry1) -> (rx0, ry0)`) so strands draw and shimmer upward from the bottom edge underneath card `04`, and added visibility gating (`hasBottomEntered`) with slower pacing (`2.35s`, `0.11s` stagger) so the bottom-corner reveal plays only when actually scrolled into view.
- **[Security Cube]** Updated `securityPricing.jsx` `.security-cube-wrapper` to `viewport={{ once: true, amount: 'some', margin: '0px 0px 120px 0px' }}` (`0.55s` fade) so the isometric cube blooms in immediately as the green card enters the viewport instead of appearing late.
- **[Footer Curtain & Masthead]** Fixed `position: sticky; bottom: 0` on `#footer` by switching `overflow-x: hidden` to `overflow-x: clip` on `html, body` and `.landing-container` (adding `z-index: 2` on middle sections to prevent bleed). Restored `.section-newsletter-sheet` `36px` rounded bottom corners, upgraded footer gradient depth (`#0D6E33 -> #074C22 -> #032B13 -> #011B0B`), brightened the dotted hairline divider, and tuned the giant `DaakChain` masthead:
  - Added `-60px` bottom crop with a `52%` dark emerald fade overlay (`::after`) so the base melts smoothly into the floor.
  - Matched `.footer-watermark-text` to `.footer-container-inner` width and trimmed `Onest` sidebearings (`-0.077em` left, `-0.005em` right) for exact `0px` ink alignment on both edges.
  - Anchored letters cleanly below the rounded white sheet edge via dynamic `safeClearance` (`36px` breathing room) with a slow one-by-one reveal (`0.9s`, `0.12s` stagger).
- **[Footer Details]** Equalized `.footer-legal-row` line heights (`gap: 0`, `align-items: baseline`, `line-height: inherit` -> `36.79px` both sides), enlarged `LinkedIn` (`114x49px`) and `X` (`66x49px`) buttons, and wrapped the tagline across two lines (`Autonomous dispatch` / `for operating companies`).
- **[01:58]** **Lenis Smooth Scroll:** Installed `lenis` (`^1.3.32`) and mounted it exclusively on `/` in `landing.jsx` (`lerp: 0.085`, `smoothWheel: true`, `anchors: true`, `prefers-reduced-motion` guard, background scroll lock when the pilot modal is open), overriding `scroll-behavior: auto` on `html.lenis` to prevent native smooth-scroll jitter.
- **[02:02]** **Back-to-Top Glide:** Added a custom cubic ease-in-out curve to `scrollToTarget` and slowed the footer `Back to top ↑` glide to `2.3s` (verified `5900px -> 5742px -> 2699px -> 0px`).
- **[02:07 - 02:10]** **Branding & Dynamic Titles:** Created a tightly cropped square `favicon.svg` (`viewBox="285 292 3150 3150"`) from the exact `dc-logo.svg` mark on a rounded `#012F13` badge, kept base `<title>DaakChain</title>` in `index.html`, and wired dynamic route titles (`DaakChain - Home` on `/`, `DaakChain - Login` on `/login`).
- **[02:12 - 02:17]** **Pilot Modal Fix:** Fixed `.form-input-control:focus` in `landing.css` (replaced leftover `#012F13` fill and double global `:focus-visible` outline with clean `#FFFFFF` fill, `#0A632E` border, and soft halo). Replaced inline styles on `Submit Pilot Request` with `.btn-pilot-submit` (`#8BC53D` fill, `#012F13` text, borderless; `#0A632E` fill with `#FFFFFF` text on hover).

## Session 19: Build Stability, Refactoring, Cleanup & Pre-Release Gate
*Goal: Eliminate dev-server CSS race conditions, clean up naming and unused files, fix lingering auth redirects, and verify every route end-to-end.*

- **[CSS HMR Fix]** Diagnosed a race condition where `tailwindcss -o ./src/tailwind.css` truncated the file mid-write while Vite watched it, causing Vite to serve an empty stylesheet and break `box-sizing: border-box` site-wide. Switched `main.jsx` to import `./global.css` directly (compiled in-memory by Vite's PostCSS config) and simplified `frontend/package.json` scripts to `vite` and `vite build`.
- **[Refactor & Cleanup]** Renamed all 15 landing component files to camelCase (`dashboardCard.jsx`, `footer.jsx`, `gettingStarted.jsx`, `halftoneField.jsx`, `halftoneGlyph.jsx`, `hero.jsx`, `instrumentsGrid.jsx`, `nav.jsx`, `newsletter.jsx`, `rulesBento.jsx`, `securityPricing.jsx`, `situations.jsx`, `lightStreaks.jsx`, `primitives/countUp.jsx`, `primitives/odometer.jsx`) and updated all imports. Removed all legacy reference names from active source/classes/comments, humanized landing page comments into minimal lowercase style (restoring original comments in all 9 non-landing files), deleted 9 unused/stale files (`tailwind-out.css`, `tailwind.css`, `PillarCanvas.jsx`, `bg-card-1.svg`, `icons.svg`, `verify_*.py`), removed duplicate `skills/` and outdated `design-system/`, and added `skills-lock.json` to `.gitignore`.
- **[02:27]** **Auth Redirect Hotfix:** Final routing audit caught and fixed 5 stale `navigate('/')` redirects in `dashboard.jsx` (logout, missing token, 401/403) and `workers.jsx` (missing token, auth failure), updating all of them to `navigate('/login')`.
- **[Verification]** Production build (`npm run build`, `1.14s`), `node --check backend/server.js`, and live Playwright checks passed across all 4 routes (`/`, `/login`, `/dashboard` -> `/login`, `/workers` -> `/login`) with zero console errors, `0px` footer masthead ink alignment, and verified modal/scroll/favicon states.


---

# *Chronological record of the v2.1.0 minor update cycle*

## Session 20: Dedicated Mobile & Tablet Experience
*Goal: Deliver a dedicated, zero-compromise mobile and tablet landing architecture (`<= 1024px`) with full component/animation parity while keeping the `> 1024px` desktop codebase untouched.*

- **[Architecture Split]** Created `mobileLanding.jsx` and `mobileLanding.css` strictly scoped to `.mobile-shell` and mounted via `window.matchMedia('(max-width: 1024px)')` in `landing.jsx`. Disabled `Lenis` inertial scrolling on mobile/tablet so native touch momentum runs smoothly without RAF scroll fighting (eliminating `285ms` scroll stalls down to `<= 35ms`).
- **[Mobile Nav & Waterdrop Loader]** Built a scroll-aware sticky header (`MobileNav`, `76px` height) with a dark `#011B0B` frosted backdrop on scroll, `34px` corner logo, boxy `52x44px` 2-line hamburger toggle, frosted blur-in drawer (`0.9s` staggered blur reveal), and a `2px` scroll progress bar (`#8BC53D -> #00E5FF`) tipped with a glowing cubic-Bezier SVG waterdrop pointer.
- **[Mobile Hero & Card Zoom]** Reused the real `DashboardCard` (`mobile` prop) with 3D flip-up disabled, smooth GPU zoom-out (`0.92 -> 1.0`), mobile-clean chip/row copy (trimmed `(POD)` / `(ctns)` tags), centered 2-line headline (`Supply drops tracked from` / `just a WhatsApp text!`), symmetrically locked vertical spacing (`134px` / `38px` / `38px` / `135px`), light borderless `3M | YTD | 1Y` pill track (shared with desktop), and horizontal swipeable spline chart.
- **[Sections, Carousels & Timeline]** Unified vertical section padding and header centering across `What you control`, `How it works`, `Getting started`, `Where it helps`, `Security & Pricing`, and `Newsletter`. Converted `InstrumentsGrid` and `Situations` into `pan-x` scroll-snap carousels with center snapping and spring-driven progress sliders. Added a scroll-linked `#8BC53D -> #00E5FF` center progress rail with boxy duration stamps (`30 min`, `1 day`, `1 hour`, `Next morning`) inside `GettingStarted`.
- **[Mobile Footer Parity]** Updated `footer.jsx` (`mobile` prop) to use `IntersectionObserver` wordmark reveal, paired `Product` and `Company` columns cleanly above a crisp dashed divider, placed legal links and the CIN line on single crisp lines, split `© 2026 DaakChain` and `Back to top ↑`, and framed the cropped `DaakChain` wordmark edge-to-edge.
- **[Tagline & Verification]** Unified hero badge and footer tagline to *"Dispatch telemetry for supply chains"*. Verified production build (`npm run build`, `1.64s`) and live Playwright viewport checks across `390x844` (mobile), `768x1024` (tablet), and `1440x900` (desktop untouched).
