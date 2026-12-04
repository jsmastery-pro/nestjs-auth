# Advanced Authentication: NestJS + Postgres + Next.js

Session-based authentication built from scratch, from the JavaScript Mastery video. Server-side sessions in Postgres, httpOnly cookies, argon2 password hashing, email verification and password reset through Resend, rate limiting, CSRF protection, and a simple role check.

```
backend/    NestJS API           http://localhost:3000
frontend/   Next.js app          http://localhost:3001
```

They're two separate apps. The root `package.json` only exists so you can install and run both with one command.

## Requirements

- Node.js 20+
- pnpm (`npm install -g pnpm`)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) for the database (or any Postgres, see below)
- A [Resend](https://resend.com) API key (free tier is fine)

## Setup

```bash
# 1. Install everything (root, backend, and frontend)
pnpm install

# 2. Add your keys
cp backend/.env.example backend/.env
#    then fill in RESEND_API_KEY (DATABASE_URL already matches Docker)

# 3. Start Postgres in Docker and create the tables
pnpm db:up
pnpm db:migrate

# 4. Run the API and the frontend together
pnpm dev
```

> **No Docker?** Create a free Postgres database on [Neon](https://neon.tech) or [Supabase](https://supabase.com), put its connection string in `DATABASE_URL`, and skip `pnpm db:up`.

Open http://localhost:3001.

> **Resend free tier:** until you verify your own domain in Resend, emails can only be sent to the address you signed up to Resend with. Use that email when you test signup and password reset.

## Scripts (from the root)

| Command | What it does |
|---|---|
| `pnpm install` | Installs the root, `backend/`, and `frontend/` |
| `pnpm dev` | Runs the API and the frontend together |
| `pnpm dev:backend` | Runs only the API |
| `pnpm dev:frontend` | Runs only the frontend |
| `pnpm db:up` | Starts Postgres in Docker |
| `pnpm db:migrate` | Applies the database migrations |
| `pnpm db:studio` | Opens Drizzle Studio to browse the tables |
| `pnpm build` | Builds both apps |

See [`backend/README.md`](backend/README.md) for the API endpoints and how each part works.
