# TalentTrack ATS

A premium Applicant Tracking System (ATS) built with **Spring Boot** and **React**.

## 🚀 Tech Stack

- **Frontend:** React 18, Tailwind CSS, Framer Motion, Axios, Lucide Icons.
- **Backend:** Spring Boot 3.4.2, Spring Security (JWT), Spring Data JPA.
- **Database:** PostgreSQL.
- **Authentication:** Stateless JWT-based authentication.

## 🛠️ Getting Started

### 1. Prerequisites
- Java 17+
- Node.js 18+
- PostgreSQL
- Maven

### 2. Database Setup
1. Install **PostgreSQL** on your system.
2. Create a new database named `talenttrack`.
3. Update `talenttrack-api/src/main/resources/application.yml` with your local PostgreSQL credentials (username and password) if they differ from the defaults (`postgres`/`password`).

### 3. Running the Backend (API)
```bash
cd talenttrack-api
./mvnw spring-boot:run
```
The API will be available at `http://localhost:8080`.

### 4. Running the Frontend (UI)
```bash
cd talenttrack-ui
npm install
npm run dev
```
The UI will be available at `http://localhost:5173`.

## 🔑 Demo Credentials
- **Username:** `admin`
- **Password:** `admin123`
*(Note: Use these if you haven't seeded the database yet. The UI has a mock fallback for demo purposes.)*

## ✨ Features
- **Modern Kanban Board:** Visualize candidate progress across stages.
- **Secure Auth:** JWT-based login with Role-Based Access Control (RBAC).
- **Responsive Design:** Premium UI that works on all screen sizes.
- **Role Management:** Different views for Recruiters, Admins, and Users.
