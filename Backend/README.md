# Suites AI - Backend API

FastAPI-powered backend service for the Suites Management System, providing case tracking, hearing calendars, document management, notifications, and AI-powered legal analysis.

---

## 🛠️ Local Development Setup

### Prerequisites
- Python 3.10 or higher
- SQLite (default for development) or PostgreSQL

### Setup Steps
1. **Navigate to the Backend directory:**
   ```bash
   cd Backend
   ```

2. **Create and activate a virtual environment:**
   * **Windows (PowerShell):**
     ```powershell
     python -m venv venv
     .\venv\Scripts\Activate.ps1
     ```
   * **macOS / Linux:**
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment Configuration:**
   * Copy the example environment file:
     ```bash
     cp .env.example .env
     ```
   * Edit `.env` and set your configuration variables (e.g., SQLite connection, OpenRouter API keys, Admin details).

5. **Run Database Migrations:**
   ```bash
   alembic upgrade head
   ```

6. **Start the Development Server:**
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   * The API will be available at: [http://localhost:8000](http://localhost:8000)
   * The interactive API docs will be at: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🚀 Production Deployment Guide

You can deploy this FastAPI backend to platforms like **Render**, **Railway**, or a virtual private server (**VPS**).

### 1. Database Configuration
By default, the backend uses a local SQLite database file (`suites.db`). For production, it is highly recommended to use a managed PostgreSQL database (such as **Supabase**, **Neon**, or **AWS RDS**).
- Update the database connection string in your environment variables:
  ```env
  DATABASE_URL=postgresql://user:password@host:port/dbname
  ```

### 2. Deployment on Render (Web Service)
1. Sign in to [Render](https://render.com) and click **New > Web Service**.
2. Connect your GitHub repository.
3. Configure the service settings:
   - **Root Directory:** `Backend`
   - **Runtime:** `Python`
   - **Build Command:** `pip install -r requirements.txt && alembic upgrade head`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Under **Advanced**, add the following **Environment Variables**:
   - `DATABASE_URL` (your production PostgreSQL connection URL)
   - `SECRET_KEY` (a strong random string)
   - `ALGORITHM` (usually `HS256`)
   - `ADMIN_EMAIL` (default admin account email)
   - `ADMIN_PASSWORD` (default admin account password)
   - `OPENROUTER_API_KEY` (if using AI features)

### 3. Deployment on Railway
1. Sign in to [Railway](https://railway.app) and click **New Project**.
2. Choose **Deploy from GitHub repository** and select your repo.
3. In the deployment settings, configure:
   - **Root Directory:** `Backend`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Go to **Variables** and add the required variables (same as above).
5. Railway will automatically build and expose the backend.

### 4. Docker Deployment
A generic Dockerfile configuration for building the backend:
```dockerfile
FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["sh", "-c", "alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port 8000"]
```
- Build the image: `docker build -t suites-backend .`
- Run the container: `docker run -p 8000:8000 --env-file .env suites-backend`
