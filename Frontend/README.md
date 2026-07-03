# Suites AI - Frontend Application

Next.js frontend for the Suites Management System, providing a modern, responsive, and animated user interface for legal case management, schedules, documents, and integrated AI assistant utilities.

---

## 🛠️ Local Development Setup

### Prerequisites
- Node.js 18.x or higher
- npm, yarn, or pnpm

### Setup Steps
1. **Navigate to the Frontend directory:**
   ```bash
   cd Frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   * Create a `.env.local` file in the `Frontend` root:
     ```env
     NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
     ```
   * *Note:* Adjust this URL if your backend API is running on a different port or domain.

4. **Start the Development Server:**
   ```bash
   npm run dev
   ```
   * Open [http://localhost:3000](http://localhost:3000) (or whichever port is assigned, e.g., `3001` if `3000` is occupied) in your browser to view the application.

5. **Build and Run for Production Locally:**
   ```bash
   npm run build
   npm run start
   ```

---

## 🚀 Production Deployment Guide

The frontend application can be easily deployed to hosting platforms like **Vercel** or **Netlify**.

### 1. Deployment on Vercel (Recommended)
Vercel is the creator of Next.js and provides first-class support for Next.js applications, including server-side rendering (SSR) and edge capabilities.

1. Sign in to [Vercel](https://vercel.com) and click **Add New > Project**.
2. Select your GitHub repository (`Suites-Ai`).
3. Configure the Project Settings:
   - **Framework Preset:** `Next.js`
   - **Root Directory:** `Frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `.next` (automatically detected)
4. Under **Environment Variables**, add:
   - **Key:** `NEXT_PUBLIC_API_URL`
   - **Value:** `https://your-backend-domain.render.com/api/v1` (the public URL of your deployed Backend service)
5. Click **Deploy**. Vercel will handle building, routing, and scaling.

### 2. Deployment on Netlify
1. Sign in to [Netlify](https://netlify.com) and select **Add new site > Import an existing project**.
2. Connect to GitHub and select the repository.
3. Configure settings:
   - **Base directory:** `Frontend`
   - **Build command:** `npm run build`
   - **Publish directory:** `.next`
4. Add the `NEXT_PUBLIC_API_URL` environment variable under Site settings > Environment variables.
5. Deploy the site.

### 3. Docker Deployment
If hosting on a VPS or custom cloud infrastructure, you can wrap the Next.js app in a Docker container.

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
ENV NEXT_PUBLIC_API_URL=https://your-backend-api.com/api/v1
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 3000
CMD ["npm", "run", "start"]
```
- Build the container: `docker build -t suites-frontend .`
- Run the container: `docker run -p 3000:3000 suites-frontend`
