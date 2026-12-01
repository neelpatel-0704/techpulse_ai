# TechPulse AI

**TechPulse AI** is an editorial, AI-powered technology news publication built with React, Vite, Tailwind CSS, Node.js, Express, MongoDB, RSS aggregation, and Google Gemini. It collects dispatches from TechCrunch, The Verge, and WIRED and distills them into concise ~60-word editorial briefs.

---

## Architecture

- **Frontend (`client/`)**: React 18 + Vite + Tailwind CSS + React Router + Axios + Framer Motion + Lucide React.
- **Backend (`server/`)**: Express.js REST API, Mongoose ODM, `rss-parser`, `@google/genai`, Helmet, CORS, and rate limiting.
- **Vercel Serverless Entry (`api/index.js`)**: Exports the Express app (`server/app.js`) as a Vercel Serverless Function with cached MongoDB connections.
- **Local Server Entry (`server/server.js`)**: Runs the persistent Express server with `node-cron` (every 30 minutes) for local development.

---

## Local Development

### Prerequisites

- **Node.js** v18+
- **MongoDB** (local `mongod` on `127.0.0.1:27017` or a MongoDB Atlas URI)
- **Google Gemini API Key** (optional; falls back to clean RSS excerpts if omitted)

### 1. Backend Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/techpulse_ai
GEMINI_API_KEY=your_gemini_api_key_here
CRON_SECRET=your_local_cron_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the local backend:

```bash
npm run dev
```

### 2. Frontend Setup

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api/*` requests to `http://localhost:5000`.

---

## Production Deployment (Vercel + GitHub)

### 1. MongoDB Atlas Setup

1. Create a cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write permissions.
3. Under **Network Access**, allow Vercel's serverless IP access (`0.0.0.0/0` or Atlas IP integration).
4. Copy the connection string:
   ```
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/techpulse_ai?retryWrites=true&w=majority
   ```

### 2. Import GitHub Repository in Vercel

1. Go to [Vercel Dashboard](https://vercel.com/new) and import `pateldarshan0225-sudo/TECHPULSE`.
2. Keep **Root Directory** as `./` (repository root).
3. `vercel.json` automatically configures:
   - **Build Command**: `npm run vercel-build`
   - **Output Directory**: `client/dist`
   - **API Routing**: `/api/*` → `/api/index.js`
   - **SPA Routing**: All other routes → `/index.html`

### 3. Configure Vercel Environment Variables

In **Vercel Project → Settings → Environment Variables**, add:

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string |
| `GEMINI_API_KEY` | Recommended | Google Gemini API key (server-side only) |
| `CRON_SECRET` | Yes | Random secret string to protect `/api/news/cron` |
| `NODE_ENV` | Yes | Set to `production` |
| `CLIENT_URL` | Optional | Comma-separated allowed origins if using a custom domain |

> **Security**: Never prefix `MONGODB_URI`, `GEMINI_API_KEY`, or `CRON_SECRET` with `VITE_`. Leave `VITE_API_URL` unset so the frontend uses same-origin `/api`.

### 4. Cron Scheduling Notes (Hobby vs Pro)

- `vercel.json` is configured with a daily Vercel Cron (`"0 6 * * *"` hitting `/api/news/cron`) so deployments succeed on **both Vercel Hobby and Pro plans**.
- **If you are on Vercel Pro** and want 30-minute updates, change `"schedule"` in `vercel.json` to `"*/30 * * * *"`.
- **If you are on Vercel Hobby** and want 30-minute updates, you can trigger `https://<your-app>.vercel.app/api/news/cron` every 30 minutes from an external scheduler (e.g., GitHub Actions or cron-job.org) with header:
  ```
  Authorization: Bearer <YOUR_CRON_SECRET>
  ```

### 5. Post-Deploy Verification

1. Visit `https://<your-app>.vercel.app/api/health` — verify `"status": "ok"` and `"database": "connected"`.
2. Trigger initial collection by clicking **Refresh Edition** in the UI (or calling `POST /api/news/refresh`).
3. Visit `/explore`, `/bookmarks`, and `/about` and refresh the browser to confirm SPA routing works.

---

## Troubleshooting

- **503 / Database disconnected on `/api/health`**: Verify `MONGODB_URI` in Vercel Environment Variables and ensure Atlas Network Access allows `0.0.0.0/0`.
- **401 Unauthorized on `/api/news/cron`**: Confirm `CRON_SECRET` is set in Vercel Environment Variables and matches the `Authorization: Bearer <CRON_SECRET>` header.
- **CORS error on custom domain**: Add your custom domain (e.g., `https://techpulse.yourdomain.com`) to `CLIENT_URL` in Vercel Environment Variables.
