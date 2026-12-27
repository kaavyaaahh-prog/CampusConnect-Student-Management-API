# CampusConnect — Full Stack Student Management Platform

CampusConnect is a full-stack student management platform built with **React**, **TypeScript**, **Vite**, **Express.js**, and **MySQL 8**. It provides complete student CRUD operations, backend-powered search and analytics, CSV import/export, persistent activity logs and notifications, a live API Explorer, honest database health monitoring, and 12 coordinated dark themes.

---

## Features

- **Landing Page**: Hero section with interactive dashboard preview (clearly labeled as sample preview data), feature showcase, about section, REST API overview, technology stack, validated contact form, and footer.
- **Dashboard Overview**: Live KPIs (`Total Students`, `Total Departments`, `Academic Years`, `Recent Registrations`, `Database Status`, `API Health`), department and academic year bar charts, 12-month registration trends, recent students, and activity timeline.
- **Student Management (Full CRUD)**: Create, read, update, and delete student records in MySQL with validation, duplicate email protection (`409 Conflict`), search, combined department/year filters, sorting, pagination, table/card views, and detailed student profile pages.
- **Global Search (`Ctrl/Cmd + K`)**: Backend-powered search across name, ID, email, department, and year with match highlighting and quick navigation.
- **Advanced Analytics**: Live Recharts Bar, Donut, Line, and Area visualizations powered by MySQL aggregations.
- **CSV Import & Export**: Multipart `.csv` file upload (or raw JSON CSV body) with required column validation, duplicate email checks, progress bar, row-by-row error reports, formula-safe CSV export, and sample template download.
- **Notification Center & Activity Logs**: Automatically recorded in MySQL `notifications` and `activity_logs` tables after operations succeed.
- **Developer API Explorer**: Fire real `GET`, `POST`, `PUT`, and `DELETE` requests against the Express backend and inspect status codes, timing, and JSON output.
- **Database Status**: Honest health diagnostic page powered by `GET /api/health` verifying live MySQL connectivity, latency, version, and schema tables.
- **Reports**: Student directory, department summary, academic year summary, and registration reports with date/department filtering, CSV export, and print-to-PDF.
- **12 Curated Dark Themes**: Instant switching persisted via `localStorage` (`Obsidian Violet` default, `Midnight Emerald`, `Carbon Orange`, `Deep Plum`, `Monochrome Silver`, `Dark Cherry`, `Electric Indigo`, `Forest Jade`, `Mocha Bronze`, `Arctic Frost`, `Sunset Coral`, `Cyber Lime`).
- **Typography**: Multi-font system pairing `Manrope` for headings, `DM Sans` for body and UI, and `IBM Plex Mono` for API endpoints, code, and database metadata.
- **Keyboard Shortcuts**: `Ctrl/Cmd + K` (search), `Ctrl/Cmd + Shift + N` (add student), `G + O/S/A/E/D/T` (navigation), `?` (help panel), `Esc` (close modals).

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite, React Router DOM, Tailwind CSS v4, Lucide React, Recharts |
| **Backend** | Node.js, Express.js, `mysql2`, `express-validator`, `cors`, `dotenv`, `multer` |
| **Database** | MySQL 8 (`campusconnect_db`) |
| **Tooling** | Postman v2.1 collection, Git, Vercel (frontend), Node.js host (backend) |

---

## Folder Structure

```text
CampusConnect/
├── database/
│   └── schema.sql                          # MySQL 8 schema & optional seed data
├── postman/
│   └── CampusConnect-API.postman_collection.json
├── server/
│   ├── config/database.ts                  # mysql2 pool & honest health check
│   ├── controllers/                        # Express route controllers
│   ├── middleware/                         # express-validator & error handler
│   ├── routes/apiRoutes.ts                 # All /api/* endpoints
│   ├── services/                           # Parameterized SQL services
│   └── utils/csv.ts                        # RFC-4180 CSV parser & safe exporter
├── src/
│   ├── components/                         # Shared modals, notices, skeletons
│   ├── context/                            # Theme, Settings, Toast, Health contexts
│   ├── layouts/DashboardLayout.tsx         # Collapsible sidebar & header shell
│   ├── pages/                              # Landing & all 11 dashboard pages
│   ├── services/api.ts                     # Typed API client
│   ├── styles/themes.ts                    # 12 coordinated dark themes
│   ├── types/index.ts                      # Shared TypeScript interfaces
│   ├── utils/format.ts                     # Date & label formatters
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── server.ts                               # Express + Vite full-stack entry point
├── .env.example
├── .gitignore
├── vercel.json
└── package.json
```

---

## MySQL 8 Database Setup

1. Ensure MySQL 8 is installed and running locally (or provision a hosted MySQL 8 instance).
2. Import the schema using MySQL Workbench or the CLI:

```bash
mysql -u root -p < database/schema.sql
```

3. (Optional) Uncomment the sample `INSERT` statements at the bottom of `database/schema.sql` to populate 12 starter student records.

---

## Environment Configuration

Copy `.env.example` to `.env` and fill in your credentials (never commit `.env`):

```env
PORT=3000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=campusconnect_db
DB_SSL=false
DB_CONNECTION_LIMIT=10

FRONTEND_URL=http://localhost:5173,http://localhost:3000
VITE_API_BASE_URL=
```

---

## Running Locally

```bash
# Install dependencies
npm install

# Start full-stack server (Express API + Vite frontend on http://localhost:3000)
npm run dev

# Type-check
npm run lint

# Build frontend and backend for production
npm run build

# Start production build
npm start
```

---

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Express API & MySQL connectivity check (`200` / `503`) |
| `GET` | `/api/students` | List students (`search`, `department`, `year`, `sortBy`, `sortOrder`, `page`, `limit`) |
| `GET` | `/api/students/:id` | Student profile and activity history |
| `POST` | `/api/students` | Register a new student (`201`, `400`, `409`) |
| `PUT` | `/api/students/:id` | Update student record |
| `DELETE` | `/api/students/:id` | Delete student record |
| `POST` | `/api/students/import` | Bulk import CSV (`multipart/form-data` `file` or JSON `csv`) |
| `GET` | `/api/students/export` | Export all or filtered students as CSV |
| `GET` | `/api/analytics/overview` | Counts, academic year breakdown, recent records & activity |
| `GET` | `/api/analytics/departments` | Department counts and average academic year |
| `GET` | `/api/analytics/registrations` | 12-month registration and cumulative growth series |
| `GET` | `/api/reports/summary` | Filterable report aggregations |
| `GET` | `/api/activity-logs` | Paginated, filterable activity audit logs |
| `GET` | `/api/notifications` | Notifications and unread count |
| `PUT` | `/api/notifications/:id/read` | Mark single notification as read |
| `PUT` | `/api/notifications/read-all` | Mark all notifications as read |
| `DELETE` | `/api/notifications` | Clear all notifications |

---

## Postman Testing

Import `postman/CampusConnect-API.postman_collection.json` into Postman.

1. Set the collection variable `baseUrl` (default: `http://localhost:3000`).
2. Run **1. Health Check** to confirm MySQL connectivity.
3. Run the requests sequentially—**2. Register Student** automatically stores the created `studentId` for the read, update, duplicate email, and delete checks.

> Note: Postman tests require a running MySQL 8 instance with `database/schema.sql` imported.

---

## Deployment Guide

### 1. MySQL Database
Provision a hosted MySQL 8 database (for example on Aiven, Railway, DigitalOcean, or AWS RDS), run `database/schema.sql`, and note the host, port, username, password, and database name. Set `DB_SSL=true` if the provider requires TLS.

### 2. Node.js Backend API
Deploy the repository to a Node.js host (Render, Railway, Fly.io, or Cloud Run) using:
- **Build command**: `npm run build`
- **Start command**: `npm start`
- Configure `PORT`, `NODE_ENV=production`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL`, and `FRONTEND_URL` (your deployed Vercel URL).

### 3. Frontend on Vercel
Import the repository into Vercel:
- `vercel.json` is preconfigured with SPA rewrites (`/(.*) -> /index.html`).
- Set environment variable `VITE_API_BASE_URL` to your deployed backend URL (e.g., `https://api.yourdomain.com`).

---

## Security Practices

- All MySQL queries use parameterized placeholders (`?`) with allowlisted sort columns.
- Database credentials are read strictly from server environment variables (never hardcoded or exposed to the frontend).
- Input validation runs on both client and server (`express-validator`).
- CSV exports neutralize formula-injection prefixes (`=`, `+`, `-`, `@`).
- Destructive operations require explicit confirmation dialogs.
- CORS restricts origins via `FRONTEND_URL`.
