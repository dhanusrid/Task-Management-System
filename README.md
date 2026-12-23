# TASKFLOW – Task Management System

**Plan Smart. Work Better. Achieve More.**

## 📌 About the Project

TASKFLOW is a Smart Employee Work and Performance Management System designed to simplify task creation, task assignment, progress tracking, and employee performance monitoring.

It provides separate dashboards for Managers and Employees to manage daily work efficiently.

## 🎯 Project Objectives

- Manage and organize tasks efficiently.
- Assign tasks to employees.
- Track employee task progress.
- Monitor deadlines and task status.
- Improve team productivity and communication.

## 👥 User Roles

### 1. Manager
- Manager Login
- Manager Dashboard
- Create, Edit and Delete Tasks
- Assign Tasks to Employees
- View Employee Details
- Monitor Task Progress
- Review Submitted Tasks
- View Reports and Performance

### 2. Employee
- Employee Login
- Employee Dashboard
- View Assigned Tasks
- Update Task Status
- Submit Tasks for Review
- Track Completed Tasks
- Report Work Blockers

## ⚙️ Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- React Router DOM
- Axios
- React Icons

### Backend
- Java 21
- Spring Boot 3
- Spring Web
- Spring Data JPA
- Spring Security
- JWT Authentication
- Maven

### Database
- MySQL 8
- Database Name: `taskflow_db`

### Tools
- Visual Studio Code
- IntelliJ IDEA
- Git
- GitHub
- Postman
- MySQL Workbench

## 🏗️ System Architecture

```text
       MANAGER / EMPLOYEE
                |
                v
        REACT FRONTEND
                |
                v
          REST API
                |
                v
       SPRING BOOT BACKEND
                |
                v
       SPRING DATA JPA
                |
                v
           MYSQL DB
          taskflow_db
```

## 🗄️ Database Tables

The project uses the following MySQL tables:

1. `users` – Stores manager and employee details.
2. `tasks` – Stores task information.
3. `task_progress` – Tracks employee task progress.
4. `task_reviews` – Stores manager task reviews.
5. `work_blockers` – Stores reported work issues.
6. `notifications` – Stores system notifications.

## 🔄 Task Workflow

```text
     CREATE TASK
          |
          v
     ASSIGN TASK
          |
          v
       PENDING
          |
          v
     IN PROGRESS
          |
          v
 SUBMITTED FOR REVIEW
          |
          v
    MANAGER REVIEW
          |
     +----+----+
     |         |
  APPROVED   CHANGES
     |         |
     v         v
 COMPLETED  IN PROGRESS
```

## 📂 Project Structure

```text
TASKFLOW/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   └── pom.xml
│
├── database/
│   └── taskflow_db.sql
│
└── README.md
```

## 🚀 Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/dhanusrid/Task-Management-System.git
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 3. Backend Setup

Open the backend folder in IntelliJ IDEA.

Configure MySQL database credentials in `application.properties`.

Run the Spring Boot application.

### 4. Database Setup

Create the MySQL database:

```sql
CREATE DATABASE taskflow_db;
```

Configure the database connection in the backend application.

## 🔐 Security Features

- Role-Based Access Control
- JWT Authentication
- Password Encryption using BCrypt
- Secure REST API Endpoints

## 🌟 Key Features

- Separate Manager and Employee Dashboards
- Task Creation and Assignment
- Task Status Management
- Employee Progress Tracking
- Task Review and Approval
- Deadline Monitoring
- Work Blocker Reporting
- Notifications

## 🔮 Future Enhancements

- Email Notifications
- Real-Time Task Updates
- Advanced Analytics Dashboard
- Export Reports as PDF
- Team Collaboration Features

## 👩‍💻 Project Information

**Project Name:** TASKFLOW – Smart Employee Work and Performance Management System

**Project Type:** Full Stack Web Application

**Frontend:** React.js

**Backend:** Java Spring Boot

**Database:** MySQL

**Version Control:** Git & GitHub

---

**TASKFLOW – Plan Smart. Work Better. Achieve More.**
