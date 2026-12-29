# Campus Pulse — Opinion Poll Management System

**Tagline:** *"Your Campus. Your Voice."*

Campus Pulse is a full-stack campus opinion polling and governance platform built for universities and colleges. Students can browse campus polls, cast verified one-person-one-vote ballots, view live analytics (when enabled), and track their voting history. Administrators can create and manage polls, configure live-results visibility, manage student accounts, and monitor campus-wide analytics.

---

## Architecture & Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Lucide React, Recharts
- **Backend:** Pure Java Servlets (`javax.servlet-api 3.1.0`), JDBC (`mysql-connector-j`), Gson, jBCrypt
- **Server:** Apache Tomcat 8.5+
- **Database:** MySQL / MariaDB (`campus_pulse_db`)

### Project Structure

```text
CampusPulse/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/campuspulse/
│       │   ├── controller/   # AuthServlet, UserServlet, PollServlet, VoteServlet, AdminServlet, HealthServlet
│       │   ├── dao/          # UserDAO, PollDAO, VoteDAO (JDBC PreparedStatements & Transactions)
│       │   ├── filter/       # CorsFilter, AuthFilter (Session & Role Enforcement)
│       │   ├── model/        # User, Poll, PollOption, Vote
│       │   ├── service/      # AuthService, PollService, VoteService, AdminService
│       │   └── util/         # DatabaseConnection, PasswordUtil, JsonUtil, ValidationUtil
│       ├── resources/
│       │   └── db.properties
│       └── webapp/WEB-INF/
│           └── web.xml
├── database/
│   ├── schema.sql
│   └── sample_data.sql
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       └── services/
└── README.md
```

---

## Default Demonstration Accounts

> [!IMPORTANT]
> Change the default administrator password immediately before deploying beyond local academic evaluation.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin@campuspulse.edu` | `Admin@123` |
| **Student (Demo)** | `aarav.sharma@campus.edu` | `Student@123` |

### Configuring Admin Credentials Securely
1. Sign in with the default administrator account and navigate to **Settings** (`/admin/settings`) to update the password (hashed with BCrypt cost factor 10).
2. Alternatively, generate a new BCrypt hash and update the `users` row in `campus_pulse_db`.
3. Configure database credentials via environment variables on Tomcat instead of plain-text files:
   - `CAMPUS_PULSE_DB_URL`
   - `CAMPUS_PULSE_DB_USER`
   - `CAMPUS_PULSE_DB_PASSWORD`

---

## Setup & Running Locally

### 1. Database Setup (MySQL / MariaDB)
Ensure MySQL is running on `localhost:3306`, then run:
```sql
SOURCE database/schema.sql;
SOURCE database/sample_data.sql;
```

### 2. Backend Build & Tomcat Deployment
1. Configure `backend/src/main/resources/db.properties` (or set `CAMPUS_PULSE_DB_*` environment variables).
2. Build the WAR package:
   ```bash
   cd backend
   mvn clean package
   ```
3. Deploy `backend/target/CampusPulse.war` into Apache Tomcat's `webapps/` folder and start Tomcat on port `8080`.
4. Verify backend health: `http://localhost:8080/CampusPulse/api/health`

### 3. One-Command Full-Stack Launch (`npm run dev`)
From the `CampusPulse/` root directory, run:
```bash
npm run dev
```
This automatically ensures MySQL (port `3306`), Apache Tomcat with `CampusPulse.war` (port `8080`), and the Vite React frontend (port `5173`) are all running together.

To run only the frontend dev server manually:
```bash
cd frontend
npm install
npm run dev
```
The Vite dev server runs at `http://localhost:5173` and proxies `/api/*` requests directly to `http://localhost:8080/CampusPulse/api/*`.

---

## Key Database Integrity & Security Features
- **BCrypt Password Hashing:** All user passwords are salted and hashed with `jbcrypt`.
- **SQL Injection Prevention:** All JDBC queries use `PreparedStatement` with bound parameters.
- **Duplicate Vote Prevention:** Enforced at both the service/transaction layer (`SELECT ... FOR UPDATE`) and database level via `UNIQUE KEY uq_votes_poll_user (poll_id, user_id)`.
- **Role-Based Access Control:** `AuthFilter` enforces active session validation and blocks non-admin access to `/api/admin/*` endpoints.
- **Live Results Visibility:** When `allow_live_results` is disabled on an open poll, `/api/polls/{id}/results` returns `403 Forbidden` to students until the poll closes.
