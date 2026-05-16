# TaskFlow — Team Task Manager

A full-stack web app for creating projects, assigning tasks, and tracking team progress with **role-based access control** (Admin / Member).

![Stack](https://img.shields.io/badge/React-19-61dafb) ![Node](https://img.shields.io/badge/Express-5-339933) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169e1) ![Railway](https://img.shields.io/badge/Deploy-Railway-0B0D0E)

## Live demo

> Add your Railway URL here after deployment, e.g. `https://taskflow-production.up.railway.app`

## Features

| Feature | Description |
|---------|-------------|
| **Authentication** | Sign up / sign in with JWT, bcrypt password hashing |
| **Projects & teams** | Create projects, invite members by email, Admin/Member roles |
| **Tasks** | Create, assign, set priority/due date, update status (Todo → In Progress → Done) |
| **Dashboard** | Stats, status breakdown, overdue tasks, recent activity |
| **RBAC** | Admins manage members & project settings; members work on assigned tasks |

## Tech stack

- **Frontend:** React 19, Vite, Tailwind CSS 4, React Router, Axios
- **Backend:** Node.js, Express 5, Prisma ORM
- **Database:** PostgreSQL
- **Deploy:** Railway (single service: API + static frontend)

## Project structure

```
taskmanager/
├── backend/
│   ├── prisma/           # Schema, migrations, seed
│   └── src/
│       ├── config/       # Prisma client
│       ├── controllers/  # Auth, projects, tasks, dashboard, members
│       ├── middleware/   # JWT auth, RBAC, validation
│       ├── routes/       # REST API routes
│       └── validators/   # express-validator rules
├── frontend/
│   └── src/
│       ├── api/          # API client
│       ├── components/   # UI components
│       ├── context/      # Auth state
│       └── pages/        # Dashboard, projects, auth
├── docker-compose.yml    # Local PostgreSQL
├── nixpacks.toml         # Railway build config
└── README.md
```

## Quick start (local)

### Prerequisites

- Node.js 18+
- Docker (for PostgreSQL) **or** a hosted Postgres URL

### 1. Start database

```bash
docker compose up -d
```

### 2. Configure environment

Copy `backend/.env.example` to `backend/.env` (a default `.env` is included for Docker Compose).

### 3. Install & migrate

```bash
npm run install:all
cd backend
npx prisma migrate deploy
npm run seed
```

### 4. Run dev servers

From the repo root:

```bash
npm run dev
```

- **Frontend:** http://localhost:5173  
- **API:** http://localhost:5000/api  

### Demo accounts (after seed)

| Email | Password | Role in demo project |
|-------|----------|----------------------|
| admin@demo.com | Password1 | Admin |
| member@demo.com | Password1 | Member |

## API overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/dashboard` | Dashboard stats & tasks |
| GET/POST | `/api/projects` | List / create projects |
| GET/PATCH/DELETE | `/api/projects/:id` | Project CRUD |
| GET/POST | `/api/projects/:projectId/members` | Team members |
| GET/POST | `/api/projects/:projectId/tasks` | Tasks |
| PATCH/DELETE | `/api/projects/:projectId/tasks/:taskId` | Update / delete task |

All routes except auth require `Authorization: Bearer <token>`.

## Deploy to Railway

1. Push this repo to **GitHub**.
2. Create a [Railway](https://railway.app) project → **Deploy from GitHub**.
3. Add a **PostgreSQL** plugin; Railway sets `DATABASE_URL` automatically.
4. Set variables on the web service:
   - `JWT_SECRET` — long random string (required)
   - `NODE_ENV` — `production`
   - `CLIENT_URL` — your Railway app URL (e.g. `https://your-app.up.railway.app`)
5. Railway uses `nixpacks.toml` to build the frontend and run migrations on start.
6. Open the generated URL and sign up, or run seed via Railway shell: `cd backend && npm run seed`.

### Production build (manual)

```bash
cd frontend && npm run build
cd ../backend
npx prisma migrate deploy
npm start
```

The Express server serves the React build from `frontend/dist` and the API under `/api`.

## Demo video checklist (2–5 min)

1. Sign up / log in with demo accounts  
2. Dashboard — stats, overdue, status chart  
3. Create a project and add a team member  
4. Create tasks, assign, change status  
5. Show Member vs Admin permissions  
6. Mention live Railway URL + GitHub repo  

## Submission checklist

- [ ] Live Railway URL in README  
- [ ] GitHub repository link  
- [ ] README (this file)  
- [ ] 2–5 minute demo video  

## License

MIT
