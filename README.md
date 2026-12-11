# LeadFlow — Lead Capture & Client Inquiry Management Dashboard

A full-stack, SaaS-style CRM dashboard built with **Next.js**, **Tailwind CSS**, **Node.js**, **Express.js**, and **SQLite** for capturing, qualifying, tracking, and converting inbound client inquiries.

Designed with a clean, Linear/HubSpot-inspired interface, persistent relational storage, real-time search and filtering, and deployment-ready architecture for **Vercel** (frontend) and **Render** (backend).

---

## Table of Contents

- [Main Features](#main-features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Screenshots](#screenshots)
- [Local Installation & Setup](#local-installation--setup)
- [Environment Variables](#environment-variables)
- [REST API Documentation](#rest-api-documentation)
- [Database Schema](#database-schema)
- [Deployment Guide](#deployment-guide)
- [Future Improvements](#future-improvements)

---

## Main Features

- **Dynamic CRM Overview & Statistics**: Real-time calculation of Total Leads, New Leads, In Progress deals, Converted Leads, win rate, and 7-day intake velocity directly from SQLite.
- **Interactive Pipeline Distribution**: Visual stage distribution bar with clickable status pills (`New`, `Contacted`, `In Progress`, `Converted`, `Rejected`).
- **Comprehensive Inquiry Management Table**:
  - Real-time keyword search across client name, email, phone, company, service, subject, and formatted Lead ID (`#LD-0001`).
  - Filter by inquiry status and service category.
  - Sort by newest, oldest, or client name (A–Z / Z–A).
  - Configurable pagination (`6`, `8`, `10`, `20` rows per page).
  - Inline status updates directly inside table rows or the detail modal.
- **Full CRUD Workflows**:
  - **Add New Lead**: Validated form (available via the top navigation modal and the dedicated sidebar view) with required field checks, email format validation, phone digit checks, and toast feedback.
  - **View Lead Details**: Modal displaying full client contact links (`mailto:`, `tel:`), company, service, subject, full inquiry message, and timestamps.
  - **Edit Lead**: Update any lead field with immediate database persistence and dashboard metric recalculation.
  - **Delete Lead**: Safe deletion protected by a confirmation dialog.
- **CSV Export**: Export filtered inquiries or download a full CRM backup as a properly escaped `.csv` file.
- **Responsive Design**: Collapsible mobile drawer sidebar, desktop/tablet table view, and mobile card layout.
- **Workspace Settings & Diagnostics**: Customizable defaults (new lead status, rows per page) and live `/api/health` diagnostics.

---

## Technology Stack

### Frontend
- **Next.js 14** (App Router, React 18, JavaScript)
- **Tailwind CSS**
- **Lucide React** icons

### Backend
- **Node.js** & **Express.js**
- **SQLite / libSQL** (`@libsql/client` for persistent cloud Turso SQLite in production, with `sql.js` local SQLite fallback for offline development)
- **CORS** & **dotenv**

---

## Project Structure

```text
leadflow-dashboard/
├── backend/
│   ├── controllers/
│   │   └── leadsController.js     # Business logic for leads & stats endpoints
│   ├── database/
│   │   └── db.js                  # SQLite initialization, atomic persistence & one-time seeding
│   ├── middleware/
│   │   ├── errorHandler.js        # 404 and centralized JSON error handling
│   │   └── validation.js          # Request payload and ID parameter validation
│   ├── routes/
│   │   └── leadsRoutes.js         # REST API route definitions
│   ├── .env.example
│   ├── package.json
│   └── server.js                  # Express application entrypoint
├── frontend/
│   ├── app/
│   │   ├── globals.css            # Tailwind base styles
│   │   ├── layout.js              # Root layout & Inter font setup
│   │   └── page.js                # Main CRM dashboard & view orchestration
│   ├── components/
│   │   ├── DeleteConfirmModal.jsx
│   │   ├── LeadDetailsModal.jsx
│   │   ├── LeadForm.jsx
│   │   ├── LeadFormModal.jsx
│   │   ├── LeadsTable.jsx
│   │   ├── PipelineOverview.jsx
│   │   ├── SettingsView.jsx
│   │   ├── Sidebar.jsx
│   │   ├── StatsCards.jsx
│   │   ├── StatusBadge.jsx
│   │   ├── ToastContainer.jsx
│   │   └── TopNav.jsx
│   ├── lib/
│   │   ├── api.js                 # Fetch wrapper for backend REST endpoints
│   │   └── constants.js           # Status themes, formatters, CSV exporter
│   ├── public/
│   │   └── logo.svg
│   ├── .env.example
│   ├── next.config.mjs
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vercel.json
├── .gitignore
├── render.yaml                    # Render Blueprint for backend + persistent SQLite disk
└── README.md
```

---

## Screenshots

> Add screenshots of your deployed or local instance under `docs/screenshots/` and link them here:
> - Dashboard Overview (Desktop & Mobile)
> - Inquiry Management Table & Inline Status Updates
> - Add / Edit Lead Modal & Lead Details View

---

## Local Installation & Setup

### Prerequisites
- **Node.js** v18+ (LTS recommended)
- **npm** v9+

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

The backend API starts on `http://localhost:5000` (configurable via `PORT` in `backend/.env`).
On first startup, it automatically creates `backend/database/leads.db` and seeds **10 realistic sample client inquiries**. Subsequent restarts preserve all existing records and modifications.

### 2. Frontend Setup

Open a new terminal window:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

The Next.js dashboard starts on `http://localhost:3000`.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | Port the Express server listens on | `5000` |
| `NODE_ENV` | Runtime environment (`development` or `production`) | `development` |
| `FRONTEND_URL` | Allowed CORS origin(s), comma-separated for multiple domains | `http://localhost:3000` |
| `TURSO_DATABASE_URL` | Turso libSQL connection URL (optional locally; recommended for Render Free persistence) | `libsql://leadflow-db-org.turso.io` |
| `TURSO_AUTH_TOKEN` | Turso database authentication token | *(secret token)* |
| `DB_PATH` | Local SQLite file path when `TURSO_DATABASE_URL` is unset | `./database/leads.db` |

### Frontend (`frontend/.env.local`)

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express backend API (no trailing slash) | `http://localhost:5000` |

---

## REST API Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check and database connectivity status |
| `GET` | `/api/stats` | Dynamic KPI totals, conversion rate, 7-day count, and service breakdown |
| `GET` | `/api/leads` | Fetch leads with optional `search`, `status`, `service`, `sort`, `page`, `limit` |
| `GET` | `/api/leads/:id` | Fetch a single lead by numeric ID |
| `POST` | `/api/leads` | Create a new lead (`201 Created`) |
| `PUT` | `/api/leads/:id` | Update all fields of an existing lead |
| `PATCH` | `/api/leads/:id/status` | Update only the status of an existing lead |
| `DELETE` | `/api/leads/:id` | Permanently delete a lead |

### Example Request (`POST /api/leads`)

```json
{
  "full_name": "Elena Rostova",
  "email": "elena.rostova@nordiccloud.io",
  "phone": "+1 (415) 890-3412",
  "company": "NordicCloud Systems",
  "service": "Web Development",
  "subject": "Enterprise Customer Portal Redesign",
  "message": "Looking to rebuild our B2B self-service portal in Next.js.",
  "status": "New"
}
```

---

## Database Schema

SQLite database with a `leads` table and `app_meta` initialization tracker:

| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` |
| `full_name` | `TEXT` | `NOT NULL` |
| `email` | `TEXT` | `NOT NULL` |
| `phone` | `TEXT` | `NOT NULL` |
| `company` | `TEXT` | `DEFAULT ''` |
| `service` | `TEXT` | `DEFAULT ''` |
| `subject` | `TEXT` | `DEFAULT ''` |
| `message` | `TEXT` | `NOT NULL` |
| `status` | `TEXT` | `NOT NULL DEFAULT 'New'` (`New`, `Contacted`, `In Progress`, `Converted`, `Rejected`) |
| `created_at` | `TEXT` | ISO-8601 UTC timestamp |
| `updated_at` | `TEXT` | ISO-8601 UTC timestamp |

---

## Deployment Guide

### Backend Deployment (Render Free + Turso Free SQLite)

1. Create a free **Turso** database (e.g., `leadflow-db`) and generate a database auth token.
2. Push this repository to GitHub.
3. In Render, create a **New Web Service** (Free tier) connected to your GitHub repository:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
   - **Environment Variables**:
     - `NODE_ENV=production`
     - `PORT=5000`
     - `TURSO_DATABASE_URL=libsql://<your-db>.turso.io`
     - `TURSO_AUTH_TOKEN=<your-turso-token>`
     - `FRONTEND_URL=https://your-vercel-app.vercel.app`
4. Deploy and copy your live Render backend URL (e.g., `https://leadflow-backend-api.onrender.com`).

### Frontend Deployment (Vercel)

1. In Vercel, click **Add New Project** and import your GitHub repository.
2. Set **Root Directory** to `frontend`.
3. Add Environment Variable:
   - `NEXT_PUBLIC_API_URL=https://leadflow-backend-api.onrender.com` (your Render URL without a trailing slash).
4. Click **Deploy**.
5. Once Vercel assigns your live domain, update `FRONTEND_URL` on Render to match your exact Vercel URL so CORS permits production requests.

---

## Future Improvements

- Role-based authentication (JWT / NextAuth) for multi-user sales teams.
- Lead activity timeline and internal follow-up notes per inquiry.
- Automated email notifications via Resend or SendGrid on new inquiry capture.
- Embeddable public lead capture widget / webhook endpoint for external landing pages.
