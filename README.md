# 🎓 CampusConnect – Student Management Platform

A Full-Stack Student Management System built to simplify student registration, record management, analytics, and database operations through a modern web application.

## 🌐 Live Application

**Live Demo:** https://campusconnect-student-management-api.onrender.com/

**GitHub Repository:** https://github.com/kaavyaaahh-prog/CampusConnect-Student-Management-API

**API Health Check:** https://campusconnect-student-management-api.onrender.com/api/health

---

## 📌 Project Overview

CampusConnect is a full-stack web application designed to manage student information efficiently. It provides a centralized dashboard to register, view, search, update, and delete student records.

The application integrates a React frontend, Express REST API, and MySQL-compatible cloud database to provide persistent data storage and real-time dashboard metrics.

## ✨ Features

- Student Registration with Form Validation
- View and Manage Student Records
- Search Student Details
- Update Existing Student Information
- Delete Student Records
- Dashboard with Live Statistics
- Department Distribution and Academic Year Analytics
- Reports and Activity Logs
- Notification Management
- API Explorer
- Database Connection Status Monitoring
- Responsive User Interface
- Theme Gallery and Settings

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js |
| Database | TiDB Cloud (MySQL Compatible) |
| API | REST API |
| Testing | Postman |
| Deployment | Render |
| Version Control | Git, GitHub |

## 🏗️ Application Architecture

Browser → React Frontend → Express REST API → TiDB Cloud Database

The frontend communicates with the backend through REST API endpoints. Student records are stored in the cloud database and retrieved for dashboard metrics and student management operations.

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API and database health |
| GET | `/api/students` | Retrieve all students |
| GET | `/api/students/:id` | Retrieve a student |
| POST | `/api/students` | Register a student |
| PUT | `/api/students/:id` | Update student details |
| DELETE | `/api/students/:id` | Delete a student |

Additional endpoints support analytics, activity logs, notifications, and other application features.

## 🗄️ Database

- Cloud-hosted TiDB database with MySQL compatibility.
- Database name: `campusconnect_db`
- Student information stored persistently.
- Activity logs used to track student management operations.
- Database connectivity monitored through the application dashboard.

## 🧪 Testing

API operations were tested using Postman.

- GET – Verified student retrieval.
- POST – Verified student registration.
- PUT – Verified student updates.
- DELETE – Verified student deletion.
- Health Check – Verified API and database connectivity.

## 🚀 Deployment

The full-stack application is deployed on Render.

**Production URL:**  
https://campusconnect-student-management-api.onrender.com/

**Health Endpoint:**  
https://campusconnect-student-management-api.onrender.com/api/health

## 🎯 Learning Outcomes

Through this project, I gained practical experience in:

- Full-stack application development
- REST API design and integration
- Database connectivity and CRUD operations
- React and TypeScript development
- API testing using Postman
- Cloud database management
- GitHub version control
- Application deployment using Render

## 👩‍💻 Developer

**Kavya M**  
B.E. Computer and Communication Engineering

GitHub: https://github.com/kaavyaaahh-prog

LinkedIn: https://www.linkedin.com/in/kavya-m-4a60133aa/

---

⭐ If you find this project interesting, feel free to explore the repository!
