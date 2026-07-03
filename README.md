# Suites AI - Suites Management System

A comprehensive Legal Suites Management System featuring case tracking, hearing scheduling, document organization, and AI-powered legal analysis. 

The project is structured as a monorepo containing both the backend service and the frontend web application in dedicated directories.

---

## 📁 Repository Structure

- **[`Frontend`](file:///d:/Projects/Suites%20Management%20System/Frontend/)**: A modern, responsive Next.js application built with TypeScript, Tailwind CSS, Framer Motion, and shadcn/ui.
- **[`Backend`](file:///d:/Projects/Suites%20Management%20System/Backend/)**: A robust FastAPI service built with Python, SQLAlchemy, Alembic, and integrated with LLMs via OpenRouter.

---

## 🚀 Quick Start Instructions

To run both services locally, please refer to their respective README documentation for setup and environment variables:

1. **Backend Setup**:
   * Navigate to `Backend/` directory.
   * Follow the [Backend Setup Guide](file:///d:/Projects/Suites%20Management%20System/Backend/README.md) to activate the Python environment, configure `.env`, run migrations, and launch uvicorn.
   * Default URL: [http://localhost:8000](http://localhost:8000)

2. **Frontend Setup**:
   * Navigate to `Frontend/` directory.
   * Follow the [Frontend Setup Guide](file:///d:/Projects/Suites%20Management%20System/Frontend/README.md) to install packages, configure `.env.local` pointing to the backend API, and start the Next.js server.
   * Default URL: [http://localhost:3000](http://localhost:3000) (or `http://localhost:3001`)

---

## 🌐 Production Deployment

Refer to the deployment sections inside the sub-directories:
- [Frontend Deployment Instructions](file:///d:/Projects/Suites%20Management%20System/Frontend/README.md#%F0%9F%9A%80-production-deployment-guide) (e.g. Vercel, Netlify, Docker)
- [Backend Deployment Instructions](file:///d:/Projects/Suites%20Management%20System/Backend/README.md#%F0%9F%9A%80-production-deployment-guide) (e.g. Render, Railway, Docker)
