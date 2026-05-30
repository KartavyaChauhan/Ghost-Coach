# 👻 Ghost Coach - AI-Powered Sports Coaching

Ghost Coach is a full-stack, AI-driven sports analysis platform. It allows athletes to upload photos of their playing stance, receive structured, actionable coaching feedback via Google's Gemini Vision model, and ask context-aware follow-up questions to an AI coach.

---

## 🚀 System Architecture & Tech Stack

The application is built with a strict separation of concerns between the client, API layer, database, and third-party AI services, emphasizing statelessness and scalability.

### Backend (Focus Area)

- **Node.js & Express** – RESTful API architecture with modular controllers and services.
- **PostgreSQL (Dockerized)** – Relational database ensuring ACID compliance for users and coaching sessions.
- **JWT & Bcrypt** – Secure, stateless authentication and password hashing.
- **Multer** – Multipart/form-data handling for local image processing.

### AI Layer

- **Google Gemini 2.5 Flash** – Utilized for both multimodal vision tasks (stance analysis) and context-aware text generation (coach chat and session comparison).

### Frontend

- **React 18 & TypeScript** – Built with Vite for rapid compilation and strict type safety.
- **Tailwind CSS & Lucide React** – Utility-first styling for a clean, responsive UI.

---

## ✨ Core Features

### 1. Secure Authentication & Session Management

- Complete registration and login flows.
- Passwords are cryptographically hashed using `bcrypt` before database insertion.
- Stateless API authentication via JSON Web Tokens (JWT) using Axios interceptors.

### 2. Multimodal AI Stance Analysis (Vision LLM)

- Users can upload stance images (`JPEG`/`PNG`).
- The backend handles the image buffer and sends it to Gemini 2.5 Flash with a strictly engineered prompt, forcing the LLM to return a consistent JSON schema.
- Data is parsed, validated, and persisted to PostgreSQL before being returned to the client.

### 3. Historical Session Tracking

- Authenticated users can view a timeline of their past coaching sessions.
- Reports are fetched dynamically from PostgreSQL, joining user profiles with their specific session data.

### 4. Progress Comparison

- Users can select two historical sessions to generate a dynamic comparison report.
- The backend retrieves both sessions and prompts Gemini to explicitly identify improvements, degraded mechanics, and provide targeted next steps.

### 🌟 Bonus: Context-Aware Coaching Chat (Stateless RAG)

Implemented an interactive chat widget attached to each historical session.

#### Architectural Decision

Instead of maintaining stateful chat memory in a database, the backend performs a just-in-time retrieval:

1. Fetches the specific session's structured report from PostgreSQL.
2. Injects the user's profile and coaching report into the system prompt.
3. Sends the enriched context to Gemini.

#### Result

A highly contextual, fail-fast, and memory-efficient AI coach that references exact flaws, recommendations, and drills from the athlete's specific session.

---

## 🛠️ Local Development Setup

### Prerequisites

- Node.js (v20+)
- Docker (for PostgreSQL)

---

### 1. Database Setup

Spin up the PostgreSQL database using Docker:

```bash
docker run --name ghostcoach-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=ghostcoach \
  -p 5432:5432 \
  -d postgres
```

---

### 2. Backend Setup

Navigate to the backend directory and install dependencies:

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ghostcoach

JWT_SECRET=your_super_secret_jwt_key
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

Start the backend server:

```bash
npm run dev
```

> **Note:** The server automatically initializes the database schema on first boot.

---

### 3. Frontend Setup

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Start the React development server:

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

---

## 🧠 Engineering Trade-offs & Next Steps

### Local Storage vs. Cloud Storage (S3)

For the scope of this project, uploaded images are stored locally in an `uploads/` directory.

In production, Multer would be replaced with direct streaming to an AWS S3 bucket, enabling:

- Horizontal scalability
- Stateless backend nodes
- Durable object storage
- Easier CDN integration

### AI Rate Limiting & Reliability

External LLM APIs occasionally return `503 Service Unavailable` errors during periods of high demand.

Current implementation:

- Robust `try/catch` handling around AI requests
- Graceful user-facing error responses
- Prevention of application crashes

Future improvements:

- Retry queues using **BullMQ**
- Background processing workers
- Exponential backoff strategies
- Request prioritization and monitoring

---

## 📈 Future Enhancements

- AWS S3 image storage
- BullMQ-based asynchronous AI processing
- Session analytics dashboard
- Multi-sport coaching templates
- Real-time coaching recommendations
- Fine-tuned sports-specific evaluation models
- Exportable progress reports and coaching summaries

---

## 🏗️ Architecture Summary

```text
React + TypeScript Frontend
            │
            ▼
     Express REST API
            │
   ┌────────┴────────┐
   ▼                 ▼
PostgreSQL      Gemini 2.5 Flash
(Database)      (Vision + Chat)
   │
   ▼
Historical Sessions
& Coaching Reports
```
