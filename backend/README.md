# Auth API: Session-Based Authentication in NestJS

The backend from the JavaScript Mastery video on authentication. Server-side sessions in Postgres, httpOnly cookies, argon2 password hashing, email verification and password reset through Resend, and a small role check for authorization.

No third-party auth service. Every piece is written by hand.

## Stack

- **NestJS 12** (API)
- **PostgreSQL** in **Docker**, with **Drizzle ORM** (any Postgres works)
- **Resend** for email, with **Handlebars** templates
- **argon2** (Argon2id) for password hashing
- **@nestjs/throttler** for brute-force protection

## Setup

```bash
pnpm install             # or run `pnpm install` from the repo root
cp .env.example .env     # then fill in the values
pnpm db:up               # starts Postgres in Docker
pnpm db:migrate          # creates the tables
pnpm start:dev
```

No Docker? Create a free Postgres database on [Neon](https://neon.tech) or [Supabase](https://supabase.com) and put its connection string in `DATABASE_URL`. Skip `db:up`.

To browse the tables, run `pnpm db:studio` (Drizzle Studio).

On start you should see `✅ Database connected`.

### Environment variables

| Variable | What it's for |
|---|---|
| `DATABASE_URL` | Postgres connection string (the default matches `docker-compose.yml`) |
| `RESEND_API_KEY` | Resend API key |
| `EMAIL_FROM` | Sender address. `onboarding@resend.dev` works for testing |
| `FRONTEND_URL` | Frontend origin. Used for CORS and the links inside emails |
| `PORT` | API port (default `3000`) |
| `NODE_ENV` | Set to `production` to make the cookie `Secure` (HTTPS only) |

> **Resend free tier:** until you verify your own domain in Resend, you can only send emails to the address you signed up to Resend with. Use that email when testing signup and password reset.

## Endpoints

All routes are under `/auth`. Success responses look like `{ success: true, statusCode, message, data }`, and errors look like `{ success: false, statusCode, message, errors? }`.

| Method | Route | Auth | What it does |
|---|---|---|---|
| POST | `/signup` | throttled | Create an account, send a verification email |
| POST | `/verify` | | Verify email with `{ token }` from the email link |
| POST | `/resend-verification` | throttled | Send a fresh verification link (the chapter 06 challenge) |
| POST | `/signin` | throttled | Check credentials, create a session, set the `session_id` cookie |
| POST | `/signout` | | Delete the session and clear the cookie |
| GET | `/me` | session | The current user |
| POST | `/forgot-password` | throttled | Email a password reset link |
| POST | `/reset-password` | | Set a new password with `{ token, password }`, log out everywhere |
| POST | `/change-password` | session, throttled | Change password, log out every other session |
| GET | `/admin` | session + `admin` role | Authorization example |

Throttled routes allow 5 requests per minute per IP. Reset password isn't throttled on purpose: its token is 32 random bytes, so there's nothing to guess.

## How it works (short version)

- **Passwords** are hashed with argon2. The database never sees a plain password.
- **Sessions** live in the `sessions` table. The browser gets a random session ID in an `httpOnly`, `SameSite=Lax` cookie. The database stores only a SHA-256 hash of it, so a leaked database can't be used to hijack sessions.
- **Verification and reset tokens** follow the same pattern: the raw token goes in the email, only its hash is stored, and each one expires and works once.
- **Logout** deletes the session row, so it's dead immediately, everywhere.
- **CSRF:** the cookie is `SameSite=Lax`, and a middleware rejects any state-changing request whose `Origin` isn't `FRONTEND_URL`.
- **Password reset** kills every session. **Password change** kills every session except the current one.
- **Roles:** every user has a `role` (`user` by default). `RolesGuard` checks it on every request, so a role change counts right away.

## Project structure

```
src/
  auth/            controller, service, guards, decorators, DTOs, types
  mail/            Resend wrapper + Handlebars templates
  database/        Drizzle module + schema (users, sessions, verification_tokens)
  common/          response interceptor, exception filter, Origin check middleware, shared decorators
drizzle/           generated SQL migrations
```
