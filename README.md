# 🚀 Sales Outreach & Pipeline Management Platform
> **Enterprise AI & B2B Sales Intern Enablement System**

An end-to-end sales outreach platform built for Sales Development Representatives (SDRs), Sales Interns, and Outbound Growth teams to accelerate LinkedIn prospecting, handle objections, manage pipelines, and book qualified client discovery meetings.

---

## 🌟 Key Features

1. **Executive Outbound Dashboard (`/dashboard`)**
   - Live tracking of daily prospecting targets (Leads Researched, Outreach Sent, Meetings Booked).
   - Real-time pipeline metrics: Pipeline Value ($24,500), Win Rate (33%), and Follow-ups Due.
   - Weekly Outreach Velocity & Meeting Rate trendline chart.
   - Upcoming discovery calls with direct "Join Meet" integration and prep briefs.
   - Priority outreach queue and live team activity feed.

2. **LinkedIn Pipeline Board (`/clients`)**
   - Trello / Kanban-style visual pipeline board with drag-and-drop deal progression:
     - **Researched**: Prospect and company domain profiled.
     - **Outreach Sent**: LinkedIn connection note or InMail dispatched.
     - **Meeting Booked**: Pre-qualified discovery call scheduled.
     - **Demo Held**: Product pitch and objection battlecards delivered.
     - **Qualified / Proposal**: Commercial proposal under active review.
     - **Closed Won**: Contract signed and deal won.
   - Instant toggle between Kanban Board and Tabular Grid views.
   - Detailed Client Dossier modal with pain points, LinkedIn notes, and AI outreach angles.

3. **Product Catalog & Presentation Suite (`/products`)**
   - Empowers interns with full product pitch kits for customer conversations:
     - **HR Agent**: Autonomous recruitment, resume screening, and WhatsApp interview scheduling.
     - **Procurement Agent**: Autonomous RFQ management, supplier price auditing, and PO reconciliation.
   - Target ICP (Ideal Customer Profile) guidelines and measurable Business ROI value metrics.
   - Sales Outreach Playbook with tailored LinkedIn connection notes (<300 chars), InMail scripts, and cold email sequences.
   - Pricing tiers (Starter, Growth, Enterprise).
   - Interactive Pitch Deck Presentation modal and Objection Battlecards.

4. **Meeting Booking & Calendar Center (`/meetings`)**
   - Discovery calls and product demo scheduling hub.
   - Automated **Prep Briefs**: Synchronizes client pain points, pitch angle, and talking points for the assigned Account Executive (AE).
   - 1-Click Google Meet integration and status management (Scheduled, Completed, Rescheduled, No-Show).

5. **AI Sales Copilot & Support (`/assistant`)**
   - ChatGPT-style copilot powered by Google Gemini (Enterprise 2.5 Flash).
   - Real-time objection handling (e.g. *"Client says they already have a vendor and are happy"*).
   - High-converting InMail and cold email script generation across industries (SaaS, Logistics, Healthcare, Manufacturing).
   - Natural language support in both English and Roman Urdu.

6. **Team & Intern Management (`/users`)**
   - Role-Based Access Control (Admin vs Sales Intern / Viewer).
   - User creation, password management, and intern activity tracking.

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 18+ or 20+
- npm or pnpm

### 2. Installation
```bash
git clone <repo-url>
cd sales-outreach
npm install
```

### 3. Environment Variables (Optional)
Create a `.env.local` file in the root directory:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key_min_32_chars
GEMINI_API_KEY=your_gemini_api_key
```
> *Note: If MongoDB or Gemini API keys are omitted, the platform automatically runs on its built-in in-memory sales store and deterministic playbook fallback.*

### 4. Running Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Demo Credentials

| Role | Username | Password |
| :--- | :--- | :--- |
| **Sales Lead / Admin** | `sales.admin` | `sales123` |
| **Sales Intern / SDR** | `intern.sales` | `sales123` |
| **System Admin** | `admin` | `admin123` |
