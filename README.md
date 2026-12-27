# CampusConnect – Full Stack Student Management Platform

CampusConnect is a full-stack student management platform built using React, TypeScript, Node.js, Express.js, and a MySQL-compatible TiDB Cloud database.

It provides student registration, management, analytics, REST APIs, activity tracking, notifications, and CSV import/export through a responsive dashboard.

## Live Demo

**Live Application:** https://campusconnect-student-management-api.onrender.com/

**Backend Health Check:** https://campusconnect-student-management-api.onrender.com/api/health

## Features

- Student registration and management
- Complete CRUD operations
- Student search, filtering, sorting, and pagination
- Dashboard analytics and reports
- CSV import and export
- Activity logs and notifications
- Developer API Explorer
- Database health monitoring
- Responsive interface with multiple themes

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js |
| Database | TiDB Cloud (MySQL Compatible) |
| API Testing | Postman |
| Deployment | Render |
| Version Control | Git and GitHub |

## Database

Database: `campusconnect_db`

Tables:
- students
- activity_logs
- notifications

The application uses TiDB Cloud with MySQL compatibility and SSL-enabled database connections.

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API and database health |
| GET | `/api/students` | Retrieve students |
| GET | `/api/students/:id` | Retrieve one student |
| POST | `/api/students` | Register a student |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |
| GET | `/api/analytics/overview` | Dashboard analytics |
| GET | `/api/notifications` | Retrieve notifications |
| GET | `/api/activity-logs` | Retrieve activity logs |

## Postman API Testing

The following CRUD operations were successfully tested using Postman:

- GET – Retrieve students
- POST – Register a student
- PUT – Update student details
- DELETE – Delete a student

Database persistence was verified through the API responses.

## Local Setup

1. Clone the repository:

```bash
git clone https://github.com/kaavyaaahh-prog/CampusConnect-Student-Management-API.git
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file using `.env.example` and configure your database credentials.

4. Run the application:

```bash
npm run dev
```

5. Open:

```text
http://localhost:3000
```

## Production Deployment

The application is deployed on Render.

**Build Command:**

```bash
npm install && npm run build
```

**Start Command:**

```bash
npm start
```

Production environment variables and database credentials are configured securely through Render.

## Security

- Database credentials are stored in environment variables.
- `.env` files are excluded from Git.
- SQL queries use parameterized statements.
- Server-side input validation is enabled.
- Database connections use SSL.

## Developer

**Kavya M**

Computer and Communication Engineering

GitHub: https://github.com/kaavyaaahh-prog

---

*CampusConnect – Simplifying Student Management with Full Stack Technology.*
