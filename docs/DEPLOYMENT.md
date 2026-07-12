# Deployment Guide

AssetFlow is fully containerized and includes deployment configurations for both managed Platform-as-a-Service (PaaS) providers and traditional Docker hosts.

## 1. Docker Compose (Local & Self-Hosted)

The `docker-compose.yml` orchestrates three services:
- **frontend**: Nginx serving the static Vite build.
- **backend**: Node.js API server.
- **redis**: In-memory data store for caching/rate-limiting.

### Steps:
1. Copy `.env.example` to `.env` and configure `MONGO_URI`, `JWT_SECRET`, etc.
2. Run the stack:
   ```bash
   docker-compose up -d --build
   ```
3. The frontend is accessible at `http://localhost`, the API at `http://localhost:5000`.

## 2. CI/CD Pipeline (GitHub Actions)

A GitHub Action (`.github/workflows/deploy.yml`) is provided for automated testing and building.
- Triggers on push or PR to `main`/`master`.
- Installs dependencies and runs the Vite build to ensure no regression failures.

## 3. Render (Backend Deployment)

The backend is configured to deploy effortlessly on Render using `render.yaml`.

### Steps:
1. Connect your GitHub repository to Render.
2. Render will automatically detect `render.yaml`.
3. Fill in the required Environment Variables in the Render Dashboard (`MONGO_URI`, `JWT_SECRET`).
4. Click Deploy.

## 4. Vercel (Frontend Deployment)

The frontend is optimized for edge deployment on Vercel, utilizing `vercel.json` for SPA routing configuration.

### Steps:
1. Connect your repository to Vercel.
2. Change the Root Directory to `client/`.
3. Set the Framework Preset to Vite.
4. Add the `VITE_API_URL` environment variable pointing to your Render backend URL.
5. Deploy. The `vercel.json` ensures that all routes rewrite to `index.html` preventing 404s on deep links, and it implements caching headers.
