# Vitra

A full-stack personal health tracking app built with React and Express. Track meals, weight, supplements, fasting, water intake, steps, and cigarette consumption — all from a single dashboard with real-time analytics and projections.

## Features

- **Dashboard** — daily overview with charts, streaks, and projected weight change
- **Meal Tracking** — log meals with calorie and macro breakdown; save templates for quick entry
- **Weight Log** — record body weight over time with trend visualization
- **Supplement Tracker** — mark daily supplement intake (Vitamin D, Zinc, Omega-3, Creatine, etc.)
- **Intermittent Fasting** — 16:8 fasting timer with session history
- **Water Intake** — track daily water consumption by the glass
- **Step Counter** — log daily step counts
- **Cigarette Tracker** — monitor cigarette consumption with historical data
- **Analytics** — historical charts for calories, weight, and habit trends
- **PWA** — installable on mobile with offline support
- **Multi-language** — English and French (i18n)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS |
| State | Zustand, React Query |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Express, TypeScript, Node.js |
| Database | PostgreSQL (Supabase) |
| Auth | Supabase Auth (JWT) |
| Deployment | Netlify (frontend) |

## Prerequisites

- Node.js 18+
- npm
- A [Supabase](https://supabase.com) project (provides PostgreSQL + Auth)

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/alexandreelkhoury/Vitra.git
cd Vitra
```

### 2. Set up environment variables

**Frontend** — copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

```
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
VITE_API_URL=http://localhost:3000
```

**Backend** — copy `backend/.env.example` to `backend/.env`:

```bash
cp backend/.env.example backend/.env
```

```
DATABASE_URL=postgresql://postgres:<password>@db.<project-ref>.supabase.co:5432/postgres
SUPABASE_JWT_SECRET=<your-jwt-secret>
PORT=3000
NODE_ENV=development
ALLOWED_ORIGIN=http://localhost:5173
```

### 3. Install dependencies

```bash
npm install
cd backend && npm install
```

### 4. Run database migrations

Apply the SQL migration files in `backend/db/migrations/` to your Supabase project via the SQL Editor or CLI.

### 5. Start development servers

```bash
# Frontend (from project root)
npm run dev

# Backend (from backend/)
cd backend && npm run dev
```

The frontend runs at `http://localhost:5173` and the API at `http://localhost:3000`.

## Scripts

### Frontend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

### Backend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start with nodemon (auto-reload) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start` | Run compiled production server |

## Project Structure

```
├── src/                    # React frontend
│   ├── api/                # HTTP client & API functions
│   ├── assets/             # Images & icons
│   ├── components/         # Reusable UI components
│   │   ├── charts/         # Recharts wrappers
│   │   ├── layout/         # Sidebar, header, app shell
│   │   └── ui/             # Buttons, inputs, cards
│   ├── hooks/              # React Query hooks per domain
│   ├── lib/                # Supabase client, i18n, utils
│   ├── pages/              # Page components
│   ├── store/              # Zustand store
│   └── types/              # TypeScript interfaces
├── backend/
│   ├── src/
│   │   ├── routes/         # Express route handlers
│   │   ├── services/       # Business logic
│   │   ├── repositories/   # Database access layer
│   │   ├── middleware/      # Auth, CORS, rate limiting
│   │   ├── db/             # Database client
│   │   └── types/          # Backend type definitions
│   └── db/migrations/      # SQL migration files
├── public/                 # Static assets & PWA manifest
├── vite.config.ts          # Vite + PWA config
├── tailwind.config.js      # Tailwind config
└── netlify.toml            # Netlify deployment config
```

## Architecture

The app follows a clean client-server architecture:

- **Frontend** — React SPA with tab-based navigation. React Query handles server state caching and synchronization. Zustand manages UI state (active tab, language). Supabase JS client handles authentication directly from the browser.
- **Backend** — Express REST API with a layered architecture (routes → services → repositories). All endpoints are protected by JWT middleware that verifies Supabase auth tokens. Rate limiting and CORS are applied globally.
- **Database** — PostgreSQL managed by Supabase. All tables are scoped per user via `user_id` foreign keys. Includes tables for meals, supplements, cigarettes, weight, steps, water, profiles, goals, and meal templates.

## License

MIT
