# TechPulse AI

**TechPulse AI** is an AI-powered editorial technology news platform built using React, Vite, Tailwind CSS, Node.js, Express.js, MongoDB, RSS aggregation, and Google Gemini.

It collects technology news from TechCrunch, The Verge, and WIRED, processes the articles, and generates concise editorial summaries of approximately 60 words.

## Features

- **Automated News Collection:** Fetches technology news from multiple RSS sources.
- **AI-Powered Summaries:** Uses Google Gemini to generate concise news summaries.
- **News Categories:** Browse AI, Startups, Gadgets, and Technology news.
- **News Search:** Search and filter articles by category, source, and keywords.
- **Article Details:** View individual news articles and their original sources.
- **Image Management:** Handles and repairs article images.
- **REST API:** Provides backend endpoints for news, categories, sources, statistics, and health checks.
- **Scheduled Collection:** Supports automated news collection using scheduled jobs.
- **Responsive Interface:** Modern React interface with Tailwind CSS and Framer Motion.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Routing | React Router |
| HTTP Client | Axios |
| UI & Animation | Framer Motion, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| AI Integration | Google Gemini API |
| News Collection | RSS Parser |
| Security | Helmet, CORS, Express Rate Limit |
| Scheduling | Node Cron, Vercel Cron |
| Deployment | GitHub, Vercel |

---

## Project Structure

```text
techpulse_ai/
│
├── api/
│   └── index.js
│
├── client/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── jobs/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
├── package.json
├── vercel.json
└── README.md
```

---

## Prerequisites

Install the following before running the project:

- Node.js 18 or later
- npm
- MongoDB local installation or MongoDB Atlas account
- Google Gemini API key (optional)

---

## Local Development Setup

### 1. Clone the Repository

```bash
git clone https://github.com/neelpatel-0704/techpulse_ai.git
cd techpulse_ai
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory using `.env.example` as a reference.

Configure the following variables:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/techpulse_ai
GEMINI_API_KEY=your_gemini_api_key
CRON_SECRET=your_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the application:

```text
http://localhost:5173
```

The Vite development server proxies `/api` requests to the local Express backend at port 5000.

---

## API Endpoints

The backend provides the following API endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend and database health |
| GET | `/api/news` | Retrieve news articles |
| GET | `/api/news/categories` | Retrieve news categories |
| GET | `/api/news/sources` | Retrieve news sources |
| GET | `/api/news/stats` | Retrieve news statistics |
| GET | `/api/news/:id` | Retrieve an individual article |
| POST | `/api/news/refresh` | Trigger news collection |
| GET | `/api/news/cron` | Scheduled news collection endpoint |
| POST | `/api/news/repair-images` | Repair article images |

**Note:** Protected endpoints may require authorization. Check the backend route implementation for the required headers and permissions.

---

## Production Deployment — Vercel + GitHub

TechPulse AI supports deployment through Vercel using its Express serverless entry point.

### 1. Upload the Project to GitHub

GitHub Repository:

https://github.com/neelpatel-0704/techpulse_ai

Push your latest changes to the `main` branch.

### 2. Configure MongoDB Atlas

1. Create a MongoDB Atlas account.
2. Create a database cluster.
3. Create a database user with appropriate read/write permissions.
4. Configure Network Access to allow your deployed application to connect.
5. Copy your MongoDB connection string.

Use this connection string format:

```text
mongodb+srv://USERNAME:PASSWORD@YOUR_CLUSTER.mongodb.net/techpulse_ai?retryWrites=true&w=majority
```

Use a strong database password. Restrict network access to trusted addresses where possible. If using `0.0.0.0/0`, understand that it allows connections from any IP address, so strong credentials and appropriate database permissions are essential.

### 3. Import the GitHub Repository into Vercel

1. Open https://vercel.com/new
2. Sign in using GitHub.
3. Import `neelpatel-0704/techpulse_ai`.
4. Set the Root Directory to the repository root (`./`).
5. Use the Vite/React frontend build configuration.

The project uses the following build configuration:

| Setting | Value |
|---|---|
| Framework | Vite |
| Root Directory | `./` |
| Build Command | `npm run vercel-build` |
| Output Directory | `client/dist` |
| Install Command | `npm install` |

The root `vercel.json` configures:

- Frontend build output.
- API routing through `api/index.js`.
- Express application integration.
- SPA fallback routing.
- Scheduled Cron configuration.

### 4. Configure Environment Variables

Open:

**Vercel Dashboard → Your Project → Settings → Environment Variables**

Add the following variables:

| Variable | Value |
|---|---|
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `GEMINI_API_KEY` | Your private Gemini API key |
| `CRON_SECRET` | A strong randomly generated secret |
| `NODE_ENV` | `production` |

Configure these variables for the Production environment.

`CLIENT_URL` can also be configured if your application requires an explicitly allowed frontend origin.

**Security requirements:**

- Never upload `.env` files to GitHub.
- Never expose API keys in frontend code.
- Never prefix backend secrets with `VITE_`.
- Never share your MongoDB password or Gemini API key publicly.

### 5. Scheduled News Collection

The project supports two scheduling approaches:

**Local development:**

The persistent Express server starts the `node-cron` job configured in `server/jobs/newsCron.js`.

**Production deployment:**

Vercel Cron is configured in `vercel.json` to call:

```text
/api/news/cron
```

The current schedule is:

```text
0 6 * * *
```

This runs daily at 06:00 UTC (11:30 AM India time).

The schedule can be adjusted according to your Vercel plan's Cron limits.

Make sure the cron endpoint validates the configured secret before performing protected operations.

---

## Post-Deployment Verification

After deploying, verify the following:

### 1. Backend Health

Open:

```text
https://YOUR-VERCEL-DOMAIN.vercel.app/api/health
```

Verify that the API reports a healthy status and a connected database.

### 2. Frontend

Open:

```text
https://YOUR-VERCEL-DOMAIN.vercel.app
```

Verify that the homepage loads correctly.

### 3. News Functionality

Check:

- News articles load successfully.
- Category filters work.
- Search works.
- Article details open correctly.
- News refresh works.
- Images display correctly.

### 4. Page Navigation

Test the following pages:

```text
/explore
/bookmarks
/about
```

Refresh each page to verify SPA routing.

---

## Troubleshooting

| Issue | Possible Solution |
|---|---|
| MongoDB connection failed | Verify `MONGODB_URI` and Atlas Network Access |
| API returns 500 | Check Vercel function logs and backend errors |
| Gemini API errors | Verify the private `GEMINI_API_KEY` |
| CORS errors | Verify allowed frontend origins |
| News not loading | Check RSS sources, API responses, and database connectivity |
| Images not displaying | Check image URLs and image repair logic |
| Cron not running | Check Vercel Cron configuration and endpoint authorization |
| Page refresh returns 404 | Verify SPA rewrite configuration |

---

## Environment Configuration

The following files should remain private:

```text
.env
server/.env
client/.env
```

Use `.env.example` files to document required environment variables without including actual secrets.

---

## Future Enhancements

- Personalized technology news recommendations.
- More RSS news sources.
- Advanced AI-powered news analysis.
- Improved search and filtering.
- User authentication and personalized bookmarks.
- More advanced analytics and reporting.

---

## Author

**Neel Patel**

GitHub: https://github.com/neelpatel-0704

---

## License

This project is intended for educational and development purposes.