# AssetFlow: Hackathon Demo Script

## 1. Introduction (1 Minute)
*Hook*: "Managing physical assets in an enterprise is traditionally a spreadsheet nightmare. Laptops get lost, conference rooms get double-booked, and audits take months."
*Solution*: "AssetFlow is a Real-Time, Event-Driven Enterprise Resource Planning (ERP) platform. It provides complete visibility into Asset Lifecycles, automated Maintenance Workflows, and Physical Audits, all tracked via a state-machine workflow engine."
*Tech Stack Highlight*: "MERN Stack, Socket.IO for real-time events, JWT Authentication, and a custom State Machine."

## 2. Executive Dashboard (1 Minute)
- **Log in as Admin** (`admin@assetflow.com` / `Demo@123`).
- **Showcase the Dashboard**: Point out the KPI cards (Total Assets, Value, Active Audits). 
- *Talking point*: "All this data is powered by complex MongoDB Aggregation pipelines for speed, giving executives real-time insights."

## 3. Asset Lifecycle & Workflow Engine (1.5 Minutes)
- Navigate to **Asset Directory**.
- **Show an Asset Detail Page**: Highlight the QR Code generated automatically, and the Timeline.
- *Talking point*: "This is not just CRUD. AssetFlow uses a Workflow Registry. We enforce state transitions. An asset can't go from 'MAINTENANCE' straight to 'ALLOCATED' without passing through 'AVAILABLE'."
- Show allocating an asset to an employee. 
- *Demo Real-Time*: (If you have two browsers open, show the toast notification pop up instantly via Socket.IO).

## 4. Resource Booking Engine (1 Minute)
- Navigate to **Reservations / Booking Calendar**.
- Point out the calendar UI.
- Create a booking for "Boardroom A".
- *Talking point*: "Our reservation engine handles temporal validation in the backend. It prevents double-bookings at the database level using precise time-range checks."

## 5. Maintenance & Physical Audit (1 Minute)
- Navigate to **Audit Campaigns**.
- Open the "Q3 IT Infrastructure Audit".
- *Talking point*: "Audits are the hardest part of Asset Management. Here, we can generate a campaign, and IT staff walk around scanning QR codes. Scanning hits the `/api/audit/verify` endpoint, which dispatches an Event through our EventDispatcher. That event automatically updates this campaign's progress bar in real-time."

## 6. Architecture & Code Quality (30 Seconds)
- Open the IDE / GitHub.
- Briefly show `WorkflowEngine.js`, `EventDispatcher.js`, and `App.jsx` (showing `React.lazy` code splitting).
- *Talking point*: "We built this for production. It includes `helmet` security headers, express rate limiting, Docker containerization, and fully lazy-loaded React routes. It is deploy-ready."

## 7. Conclusion (Outro)
- "AssetFlow transforms static inventories into a living, real-time ecosystem. Thank you."
