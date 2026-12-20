# DaakChain
### *Making the Invisible Supply Chain Visible*

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Solution](#3-solution)
4. [How It Works](#4-how-it-works)
5. [Unique Selling Proposition](#5-unique-selling-proposition)
6. [Key Features](#6-key-features)
7. [System Architecture](#7-system-architecture)
8. [Technology Stack](#8-technology-stack)
9. [Core Flow](#9-core-flow)
10. [User Personas](#10-user-personas)
11. [Business Model](#11-business-model)
12. [Differentiation from Existing Solutions](#12-differentiation-from-existing-solutions)
13. [Impact](#13-impact)
14. [Future Development](#14-future-development)

---

## 1. Project Overview

| Field | Details |
|---|---|
| **Project Name** | DaakChain |
| **Tagline** | Making the Invisible Supply Chain Visible |
| **Category** | Smart Supply Chain |
| **Target Market** | FMCG distributors, pharma distributors, D2C brands with field operations in India |
| **Primary Users** | Last-mile delivery workers, warehouse handlers, kirana store owners, supply chain managers |
| **Core Technology** | WhatsApp Business API + Gemini AI + Real-time Dashboard |

---

## 2. Problem Statement

India's informal last-mile supply chain moves goods worth crores every single day — through delivery workers on bicycles and tempos, warehouse handlers sorting boxes in the dark, and kirana store owners receiving stock at 6am. **None of them are inside any digital system.**

Supply chain managers at distributing companies have zero real-time visibility into what is happening on the ground. They learn about:
- Delivery failures **days after** they happen
- Inventory discrepancies **when stocktakes are done** — weekly or monthly
- Damaged goods **when the customer complains**
- Route delays **when the driver calls** — if he calls at all

The result is undetected losses, unresolved disputes, inventory gaps, and an inability to make any data-driven decisions about the most critical part of the supply chain.

### Why Existing Tools Have Failed

Every existing supply chain tool — Unicommerce, Shadowfax, ElasticRun, basic ERPs — has tried to solve the manager's visibility problem by **forcing workers to change their behavior**:

- Download an app
- Create a login
- Scan a QR code at every stop
- Fill out a digital delivery form
- Carry a company-issued device

This has failed at scale because:

- Field workers operate on ₹3,000–₹8,000 phones with limited storage
- App adoption requires training sessions nobody has time to run
- Workers in transit don't engage with multi-step digital processes
- Literacy and digital comfort levels vary enormously across the workforce

**The informal last-mile isn't undigitized. It's digitized in the wrong place.**

---

## 3. Solution

**DaakChain** is a supply chain visibility platform where the entire data entry layer lives inside **WhatsApp** — the one app every last-mile worker already uses, every single day, without any training.

A delivery worker sends a single message the way he'd text anyone:

> *"20 box mango juice diya sharma store sector 4 ko"*

DaakChain receives it, understands it — in Hindi, English, Hinglish, or any regional mix — extracts the supply chain event, logs it as a structured record, and sends back a confirmation in seconds. The supply chain manager sees it live on a dashboard before the worker has put his phone back in his pocket.

**No app. No training. No friction. Just a WhatsApp number and one message.**

DaakChain does not digitize a process. It digitizes a **habit that already exists.**

---

## 4. How It Works

### For the Worker
1. Worker receives their route and deliveries for the day (existing process, unchanged)
2. At each stop, they send **one WhatsApp message** to the DaakChain number describing what happened
3. They receive an instant confirmation of what was logged
4. If the message is unclear, DaakChain asks **one simple follow-up question**
5. Done — the worker's job is complete

### For the Manager
1. Manager opens the DaakChain web dashboard
2. Sees a **live feed** of every event logged across their entire delivery network
3. Gets **automatic alerts** for discrepancies, rejections, and route gaps
4. Can drill into any route, worker, product, or location at any time
5. Has a full searchable audit trail of every event, forever

### Example Message Inputs the System Handles

| Worker Message | Parsed Event |
|---|---|
| `"20 box mango juice diya sharma store sector 4 ko"` | Delivery: 20 boxes mango juice → Sharma Store, Sector 4 |
| `"delivered 3 crates eggs morning shift"` | Delivery: 3 crates eggs, morning shift |
| `"sharma ne mana kar diya, damaged goods wapis"` | Rejection: damaged goods returned, Sharma Store |
| `"50 units picked up from depot gate 2"` | Pickup: 50 units, Depot Gate 2 |
| `"bhai 12 packets short tha aaj"` | Discrepancy: 12 units short logged |

---

## 5. Unique Selling Proposition

> **The only supply chain platform where the data entry interface requires zero learning — because it's a WhatsApp conversation in the worker's own language.**

Every competitor digitizes the **process**.
DaakChain digitizes the **person's existing habit.**

---

## 6. Key Features

### 1. Natural Language Event Logging
Workers log deliveries, pickups, rejections, and discrepancies in any language, any format, any grammar via WhatsApp. No structure required, no template to follow.

### 2. Multilingual AI Parsing
The Gemini-powered engine understands Hindi, Hinglish, regional language mixes, broken sentences, slang, and abbreviations. It extracts structured supply chain events from completely unstructured input.

### 3. Instant Worker Confirmation
Every logged message gets an automatic WhatsApp reply confirming exactly what was recorded — keeping workers accountable without any friction or extra effort.

### 4. Live Manager Dashboard
Real-time visibility of every delivery, rejection, pickup, and discrepancy across the entire worker and route network, updating the moment a message is received.

### 5. Discrepancy & Anomaly Detection
Automatically flags quantity mismatches (20 units dispatched, 17 confirmed received), route silences (worker inactive beyond expected time), and unusual rejection rates.

---

## 7. System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     WORKER LAYER                         │
│         (WhatsApp on any basic smartphone)               │
└────────────────────────┬────────────────────────────────┘
                         │ WhatsApp Message
                         ▼
┌─────────────────────────────────────────────────────────┐
│              WHATSAPP BUSINESS API (Twilio)              │
│         Webhook receiver — forwards to backend           │
└────────────────────────┬────────────────────────────────┘
                         │ Raw message payload
                         ▼
┌─────────────────────────────────────────────────────────┐
│                  BACKEND (Node.js + Express)             │
│                                                          │
│   ┌──────────────────────────────────────────────────┐  │
│   │            AI PARSING ENGINE                     │  │
│   │           (Gemini API)                           │  │
│   │                                                  │  │
│   │  Input:  Raw natural language message            │  │
│   │  Output: Structured JSON supply chain event      │  │
│   │                                                  │  │
│   │  {                                               │  │
│   │    event_type: "delivery",                       │  │
│   │    product: "mango juice",                       │  │
│   │    quantity: 20,                                 │  │
│   │    unit: "boxes",                                │  │
│   │    location: "Sharma Store, Sector 4",           │  │
│   │    worker_id: "+91XXXXXXXXXX",                   │  │
│   │    confidence: 0.94,                             │  │
│   │    timestamp: "2026-04-23T10:32:00Z"             │  │
│   │  }                                               │  │
│   └──────────────────────────────────────────────────┘  │
│                         │                                │
│              ┌──────────┴──────────┐                     │
│              ▼                     ▼                     │
│   ┌──────────────────┐  ┌──────────────────────────┐    │
│   │  MySQL Database  │  │  WhatsApp Confirmation   │    │
│   │  (Event Storage) │  │  Reply to Worker         │    │
│   └──────────────────┘  └──────────────────────────┘    │
│              │                                           │
└──────────────┼──────────────────────────────────────────┘
               │ Real-time Event Stream (Socket.io)
               ▼
┌─────────────────────────────────────────────────────────┐
│              MANAGER DASHBOARD (React.js)                │
│                                                          │
│  • Live event feed          • Route visibility map       │
│  • Discrepancy alerts       • Worker activity monitor    │
│  • Audit trail              • Analytics & reports        │
└─────────────────────────────────────────────────────────┘
```

---

## 8. Technology Stack

### Frontend
| Technology | Purpose |
|---|---|
| **React 19 + Vite** | Public landing page, auth flow, manager dashboard, and worker portal |
| **React Router v7** | Client-side routing (`/`, `/login`, `/dashboard`, `/workers`) |
| **Vanilla CSS + Tailwind CSS** | Design system styling, responsive layouts, and landing page polish |
| **Motion (`motion/react`)** | Scroll-linked 3D tilts, odometers, reveals, and micro-interactions |
| **Lenis** | Inertial smooth scrolling on the landing page |
| **OGL (WebGL)** | GPU-rendered halftone dot wavefield in the hero section |
| **Leaflet (`react-leaflet`)** | Live delivery map with CartoDB dark-mode tiles |
| **Lucide React** | Vector UI iconography |

### Backend
| Technology | Purpose |
|---|---|
| **Node.js + Express** | REST API server, middleware, and Twilio webhook handler |
| **JWT (`jsonwebtoken`) + `bcrypt`** | Multi-tenant manager authentication and password hashing |

### AI & NLP
| Technology | Purpose |
|---|---|
| **Gemini API (`@google/genai`)** | Natural language parsing and geolocation extraction from raw WhatsApp messages |

### Messaging Infrastructure
| Technology | Purpose |
|---|---|
| **WhatsApp Business API (via Twilio)** | Receiving worker messages and sending TwiML confirmations |

### Database
| Technology | Purpose |
|---|---|
| **MySQL (`mysql2`)** | Multi-tenant schema (`companies`, `managers`, `workers`, `supply_events`) with `lat`/`lng` precision |

### Real-time Updates
| Technology | Purpose |
|---|---|
| **Socket.io** | Instant multi-tenant WebSocket broadcasting into JWT-verified company rooms |

### Hosting & Deployment
| Technology | Purpose |
|---|---|
| **Cloudflare Pages** | Frontend deployment (`daakchain.pages.dev`) |
| **Railway / Render** | Backend server deployment |

---

## 9. Core Flow

```
1. Worker sends WhatsApp message (natural language, any language)
         ↓
2. Twilio webhook receives message and forwards to backend
         ↓
3. Gemini API parses raw text → structured JSON event
         ↓
4. If confidence is low → WhatsApp clarification sent to worker
   If confidence is high → Event logged directly to MySQL
         ↓
5. Worker receives instant WhatsApp confirmation
   ("✅ Logged: 20 boxes mango juice → Sharma Store, Sector 4")
         ↓
6. Socket.io pushes the event live to the company's JWT-verified dashboard room
         ↓
7. Anomaly detection runs → alerts fired if discrepancy found
```

---

## 10. User Personas

### Persona 1 — Ramesh, Delivery Worker
- Age 28, delivers FMCG goods across 15 kirana stores daily
- Uses a ₹5,000 Android phone
- Fluent in Hindi, comfortable with WhatsApp
- Has never downloaded a work app and won't
- **DaakChain ask of him:** Send one WhatsApp message per delivery stop

### Persona 2 — Sanjay, Distribution Manager
- Age 42, manages 60 field workers across 3 districts
- Currently tracks deliveries via phone calls and end-of-day Excel sheets
- Discovers most problems 24–72 hours after they happen
- **DaakChain gives him:** Real-time visibility across his entire network from one dashboard

### Persona 3 — Priya, Operations Head
- Age 35, oversees supply chain for a mid-size FMCG brand
- Responsible for distributor performance and loss reduction
- Needs audit trails for dispute resolution with retailers
- **DaakChain gives her:** A searchable, timestamped record of every last-mile event

---

## 11. Business Model

### Target Customer
Mid-size FMCG distributors, pharma distributors, and D2C brands with field operations — companies with ₹50Cr–₹500Cr annual revenue and 50–500 field workers currently running on phone calls and Excel sheets.

### Revenue Streams

| Model | Details |
|---|---|
| **SaaS per manager seat** | Monthly subscription per manager using the dashboard |
| **Per-event pricing at scale** | Usage-based pricing for high-volume enterprise clients |
| **Enterprise tier** | Custom integrations, dedicated support, SLA guarantees |

### Why Customers Will Pay
- Reduces shrinkage and undetected losses
- Eliminates dispute resolution costs
- Replaces manual end-of-day reporting calls
- Provides data for route and efficiency optimization
- Zero deployment cost on their end — workers need nothing new

---

## 12. Differentiation from Existing Solutions

| Feature | DaakChain | Shadowfax / ElasticRun | Traditional ERP | WhatsApp Groups |
|---|---|---|---|---|
| Requires app install | ❌ No | ✅ Yes | ✅ Yes | ❌ No |
| Requires training | ❌ No | ✅ Yes | ✅ Yes | ❌ No |
| Works on basic phones | ✅ Yes | ❌ No | ❌ No | ✅ Yes |
| Multilingual AI parsing | ✅ Yes | ❌ No | ❌ No | ❌ No |
| Structured event logging | ✅ Yes | ✅ Yes | ✅ Yes | ❌ No |
| Real-time manager visibility | ✅ Yes | ✅ Yes | ❌ No | ❌ No |
| Anomaly detection | ✅ Yes | Partial | Partial | ❌ No |
| Audit trail | ✅ Yes | ✅ Yes | ✅ Yes | ❌ No |
| Zero behavior change for worker | ✅ Yes | ❌ No | ❌ No | ✅ Yes |

**Core differentiation in one line:**
> Every competitor digitizes the process. DaakChain digitizes the person's existing habit.

---

## 13. Impact

### Immediate Impact
- Last-mile supply chain events become visible in real-time for the first time
- Inventory discrepancies detected in minutes, not days
- Delivery disputes resolvable with timestamped audit trails
- Zero cost or friction imposed on ground-level workers

### Scale Impact
- India has an estimated 12–15 million last-mile delivery workers
- The informal distribution sector handles over 90% of retail in Tier 2 and Tier 3 cities
- Every FMCG, pharma, and FMCD brand with distribution in India is a potential customer

### Social Impact
- Formalizes and gives dignity to informal workers by making their work visible and verifiable
- Creates a digital record that can be used for worker performance recognition and financial inclusion
- Reduces the "shrinkage written off" culture that often unfairly implicates ground workers

---

## 14. Future Development

### Immediate Next Steps
- Multi-language support beyond Hindi/Hinglish — Tamil, Bengali, Marathi, Telugu
- Photo and QR code parsing via WhatsApp image messages for proof of delivery

### Short-Term
- ERP and inventory system integration — SAP, Tally, Unicommerce
- Voice message support — worker speaks instead of types, AI transcribes and parses
- Automated daily summary reports sent to managers via WhatsApp

### Medium-Term
- Predictive delay detection — AI flags routes likely to miss delivery windows before they do
- Supplier and vendor portal — extending visibility upstream beyond last-mile
- Mobile app for managers who want deeper analytics beyond the web dashboard

### Long-Term
- Geographic expansion into Southeast Asia and Africa — identical informal supply chain problem exists in Nigeria, Indonesia, Bangladesh
- DaakChain Intelligence Layer — AI that learns each distributor's network patterns and proactively surfaces inefficiencies
- Financial inclusion layer — on-time delivery tracking used as credit scoring signal for worker microloans

### The Core Vision
DaakChain starts as a logging tool and evolves into the **operating system of the informal supply chain** — the first platform that has ground-truth, real-time data on how goods actually move at the last mile.

------------------------------

*DaakChain — because every delivery deserves to be seen.*
