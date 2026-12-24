# TASKFLOW Backend (Spring Boot 3 + MySQL 8 + JWT)

REST API backend for **TASKFLOW – Smart Employee Work & Performance Management System**.

## Tech Stack
- Java 21 (bytecode target; works on JDK 21+)
- Spring Boot 3.4.5
- Spring Web, Spring Data JPA (Hibernate), Spring Security
- JWT (`jjwt` 0.12.6) with BCrypt password hashing & logout revocation
- MySQL 8 (`mysql-connector-j`) with `spring.jpa.hibernate.ddl-auto=validate`
- Bean Validation & Lombok
- H2 in-memory DB for automated tests (`test` profile)

## Folder Structure
```
Backend/
├── database/
│   └── schema.sql            # DDL only for taskflow_db (6 tables, no sample data)
├── src/main/java/com/taskflow/
│   ├── config/               # SecurityConfig, CorsConfig, EnvironmentValidator
│   ├── controller/           # Auth, ManagerEmployee, ManagerTask, ManagerDashboard, Employee, Notification
│   ├── dto/                  # request/ and response/ DTOs including ApiResponse<T>
│   ├── entity/               # 6 JPA entities + enums/
│   ├── exception/            # GlobalExceptionHandler + custom exceptions
│   ├── mapper/               # DtoMapper
│   ├── repository/           # 6 Spring Data JPA repositories
│   ├── security/             # JwtTokenProvider, JwtAuthenticationFilter, TokenBlacklistService, etc.
│   ├── service/              # Business logic services
│   ├── util/                 # TaskWorkflowValidator, PasswordHashGenerator
│   └── TaskflowApplication.java
├── src/main/resources/
│   └── application.properties
├── src/test/java/com/taskflow/
├── .env                      # Local secrets (gitignored — NEVER commit)
├── .env.example              # Template with placeholders
├── .gitignore
├── pom.xml
└── README.md
```

## 1. Create MySQL Database & Schema
Run `database/schema.sql` against your local MySQL 8 server (no demo/sample rows are inserted):

```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < database\schema.sql
```

This creates `taskflow_db` with the 6 required tables:
`users`, `tasks`, `task_progress`, `task_reviews`, `work_blockers`, `notifications`.

Hibernate uses `spring.jpa.hibernate.ddl-auto=validate` so it never alters or drops tables.

## 2. Configure Environment Variables
Edit `Backend/.env` with your local values (it is ignored by `.gitignore`):

```env
DB_URL=jdbc:mysql://localhost:3306/taskflow_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password
JWT_SECRET=replace_with_a_secure_random_secret_at_least_32_characters_long
JWT_EXPIRATION=86400000
SERVER_PORT=8080
FRONTEND_URL=http://localhost:5173
```

Generate a strong `JWT_SECRET` in PowerShell:
```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
```

Spring Boot reads variables from the **process environment** (it does not auto-load `.env`). Load `.env` into your current PowerShell session before running:
```powershell
Get-Content .env | Where-Object { $_ -and -not $_.StartsWith('#') } | ForEach-Object {
    $k, $v = $_ -split '=', 2
    [System.Environment]::SetEnvironmentVariable($k.Trim(), $v.Trim(), 'Process')
}
```

## 3. Create the Initial Manager Account (Secure Procedure)
No default credentials or sample records are inserted automatically.

1. Generate a BCrypt hash for your manager password:
```powershell
$env:TASKFLOW_RAW_PASSWORD="YourStrongPasswordHere"
mvn -q exec:java -Dexec.mainClass=com.taskflow.util.PasswordHashGenerator
Remove-Item Env:TASKFLOW_RAW_PASSWORD
```
(Or compile once with `mvn -q test-compile` and run `java -cp target\classes;... com.taskflow.util.PasswordHashGenerator`.)

2. Insert the initial `MANAGER` row into MySQL using the generated hash:
```sql
USE taskflow_db;
INSERT INTO users (user_code, name, email, password_hash, role, title, department, active)
VALUES ('manager01', 'Your Name', 'manager@yourdomain.com', '<BCRYPT_HASH>', 'MANAGER', 'Engineering Manager', 'Management', 1);
```

## 4. Run Tests & Start Backend
Run automated tests (uses H2 in-memory DB under `test` profile):
```powershell
mvn test
```

Start the Spring Boot server (after loading `.env` into your shell):
```powershell
mvn spring-boot:run
```

## 5. API Response Format
Success:
```json
{
  "success": true,
  "message": "Task created successfully.",
  "data": {}
}
```
Error:
```json
{
  "success": false,
  "message": "Invalid request",
  "data": null
}
```

## 6. REST Endpoints
### Authentication
- `POST /api/auth/login` — body `{ "identifier": "email or userCode", "password": "...", "role": "MANAGER|EMPLOYEE (optional)" }`
- `POST /api/auth/logout` — revokes the Bearer token
- `GET /api/auth/me` — returns the authenticated user (never includes `passwordHash`)

### Manager (`ROLE_MANAGER`)
- `POST /api/manager/employees`
- `GET /api/manager/employees`
- `GET /api/manager/employees/{id}`
- `PUT /api/manager/employees/{id}`
- `DELETE /api/manager/employees/{id}`
- `POST /api/manager/tasks`
- `GET /api/manager/tasks` (optional query params: `status`, `priority`)
- `GET /api/manager/tasks/{id}`
- `PUT /api/manager/tasks/{id}`
- `DELETE /api/manager/tasks/{id}`
- `PUT /api/manager/tasks/{id}/assign`
- `GET /api/manager/dashboard/stats`
- `GET /api/manager/dashboard/performance`
- `GET /api/manager/dashboard/workload`
- `GET /api/manager/reviews`
- `POST /api/manager/tasks/{id}/approve`
- `POST /api/manager/tasks/{id}/request-changes`

### Employee (`ROLE_EMPLOYEE`)
- `GET /api/employee/dashboard`
- `GET /api/employee/tasks`
- `GET /api/employee/tasks/{id}`
- `PUT /api/employee/tasks/{id}/status`
- `POST /api/employee/tasks/{id}/submit`
- `GET /api/employee/completed-tasks`
- `POST /api/employee/tasks/{id}/progress`
- `GET /api/employee/tasks/{id}/progress`
- `POST /api/employee/tasks/{id}/blockers`
- `GET /api/employee/blockers`

### Notifications (Authenticated)
- `GET /api/notifications`
- `PUT /api/notifications/{id}/read`

## 7. Task Workflow
Allowed transitions enforced on the backend:
- `PENDING` → `IN_PROGRESS` (Employee / Manager)
- `IN_PROGRESS` → `SUBMITTED_FOR_REVIEW` (Employee / Manager)
- `SUBMITTED_FOR_REVIEW` → `COMPLETED` (Manager approve)
- `SUBMITTED_FOR_REVIEW` → `IN_PROGRESS` (Manager request changes)

Priorities: `LOW`, `MEDIUM`, `HIGH`.

## 8. React / Axios Integration Example
```js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('taskflow_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Login example
const { data } = await api.post('/auth/login', {
  identifier: 'manager@yourdomain.com',
  password: 'your-password',
});
localStorage.setItem('taskflow_token', data.data.token);
```

CORS is configured via `FRONTEND_URL` (defaults to `http://localhost:5173`).
