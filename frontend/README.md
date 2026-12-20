# DaakChain — Frontend Architecture
### *The Manager's Real-Time Window into the Supply Chain*

---

## 1. Overview
This directory contains the **React.js Dashboard**, which serves as the live command center for DaakChain. It is the only visual interface in the entire system, designed specifically for supply chain managers to monitor the informal delivery network in real-time.

---

## 2. Technology Stack
- **Framework:** React 19 (Bootstrapped with Vite)
- **Routing:** React Router v7 (`/`, `/login`, `/dashboard`, `/workers`)
- **Styling:** Modular CSS (`global.css`, `landing.css`, `mobileLanding.css`, `dashboard.css`, `login.css`, `workers.css`) + Tailwind CSS
- **Motion & Scroll:** `motion/react` (scroll-linked tilts, odometers, reveals) + `lenis` (smooth inertial scrolling on `/`)
- **Graphics & Maps:** `ogl` (WebGL hero dot wavefield), `react-leaflet` + `leaflet` (live delivery map), `lucide-react` (icons)
- **Real-time & Data:** `socket.io-client` (JWT-authenticated company rooms) + native Fetch API (`VITE_API_URL`)

---

## 3. UI/UX Philosophy
The dashboard was built with a premium **dark-mode** aesthetic. 
Because supply chain managers look at bright white Excel sheets all day, DaakChain uses a deep forest-green palette (`#0f2a10`) with vibrant neon-green accents (`#4ade80`). This reduces eye strain and makes critical incoming data pop instantly.

---

## 4. Core Components
The frontend is intentionally lightweight and strictly modularized into three core visual zones:

1. **Top Navigation Bar:** 
   - Houses the DaakChain branding and acts as the static anchor for the layout.
2. **Dashboard Staging Area (`<main>`):**
   - A dynamic Flexbox container that scales automatically based on the volume of incoming data.
3. **The Event Card:**
   - The fundamental unit of the UI. For every structured JSON object the backend returns, React dynamically generates a polished card containing:
     - The Event Type (Badge format)
     - The Timestamp (Formatted from raw ISO to human-readable local time)
     - The Payload (Quantity, Unit, Product, Location)

---

## 5. The Data Bridge
The frontend utilizes a `useEffect` hook to act as a bridge to the Node.js server. 

```javascript
useEffect(() => {
  fetch('http://localhost:5000/api/events')
    .then(response => response.json())
    .then(data => setEvents(data))
}, []);
```
When the app loads, it executes a `GET` request to the backend, pulls the array of supply chain events from the MySQL database, and stores them in React's state memory. React's mapping engine then instantly draws a card for every single event.
