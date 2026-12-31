<div align="center">
  <br />
    <a href="" target="_blank">
      <img src="/frontend/public/readme/readme-hero.webp" alt="Project Banner">
    </a>
  <br />

  <div>
<img src="https://img.shields.io/badge/-NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" />
<img src="https://img.shields.io/badge/-Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" />
<img src="https://img.shields.io/badge/-TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
<img src="https://img.shields.io/badge/-PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" />
<img src="https://img.shields.io/badge/-Drizzle-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black" />
<img src="https://img.shields.io/badge/-Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" />
<img src="https://img.shields.io/badge/-Resend-000000?style=for-the-badge&logo=resend&logoColor=white" />
  </div>

  <h3 align="center">Advanced Authentication | Session-Based Auth From Scratch</h3>

   <div align="center">
     Build this project step by step with our detailed tutorial on <a href="https://www.youtube.com/watch?v=XUkNR-JfHwo" target="_blank"><b>JavaScript Mastery</b></a> YouTube. Join the JSM family!
    </div>
</div>

## 📋 <a name="table">Table of Contents</a>

1. ✨ [Introduction](#introduction)
2. ⚙️ [Tech Stack](#tech-stack)
3. 🔋 [Features](#features)
4. 🤸 [Quick Start](#quick-start)
5. 🛠️ [Troubleshooting](#troubleshooting)
6. 🔗 [Assets](#links)
7. 🚀 [More](#more)

## 🚨 Tutorial

This repository contains the code corresponding to an in-depth tutorial available on our YouTube channel, <a href="" target="_blank"><b>JavaScript Mastery</b></a>.

If you prefer visual learning, this is the perfect resource for you. Follow our tutorial to learn how to build projects like these step-by-step in a beginner-friendly manner!

<a href="" target="_blank"><img src="https://github.com/sujatagunale/EasyRead/assets/151519281/1736fca5-a031-4854-8c09-bc110e3bc16d" /></a>

## <a name="introduction">✨ Introduction</a>

AI can generate a login system in seconds, but a small mistake in auth isn't just a bug, it's a breach. Advanced Authentication is a complete session-based auth system built by hand, without an auth service or auth framework, so you understand what every line does and know what to check in any auth code you ship.

The NestJS API handles signup with email verification, sign-in, protected routes, logout, password reset and change, and a simple role check. Sessions live in Postgres, so they can be revoked instantly, while the browser only holds a random session ID in an httpOnly cookie. Passwords are hashed with argon2, and session IDs and email tokens are stored only as hashes. A connected Next.js frontend lets you see the full flow working end to end.

If you're getting started and need assistance or face any bugs, join our active Discord community with over **50k+** members. It's a place where people help each other out.

<a href="https://discord.com/invite/n6EdbFJ" target="_blank"><img src="https://github.com/sujatagunale/EasyRead/assets/151519281/618f4872-1e10-42da-8213-1d69e486d02e" /></a>

## <a name="tech-stack">⚙️ Tech Stack</a>

- **[NestJS](https://nestjs.com/)** is a TypeScript framework for building structured Node.js server applications with modules, services, and guards. It powers the entire auth API here. Guards protect routes and check roles, while a global interceptor and exception filter keep every response in a consistent shape.

- **[Next.js](https://nextjs.org/)** is a React framework for building full-stack web applications. It runs the separate frontend for this project. The app connects to the NestJS API so you can use each auth flow from the browser.

- **[TypeScript](https://www.typescriptlang.org/)** is a superset of JavaScript that adds static typing. It types the API's request data, database rows, and authenticated user. The user type attached to each request deliberately leaves out the password hash.

- **[PostgreSQL](https://www.postgresql.org/)** is an open-source relational database. It stores users, sessions, and verification tokens. Keeping sessions in the database makes the server the source of truth, so deleting a row ends that session immediately.

- **[Drizzle ORM](https://orm.drizzle.team/)** is a TypeScript ORM with a SQL-like query builder. It defines the database schema and runs type-safe queries in the API. Its companion tool, Drizzle Kit, generates and applies migrations and provides Drizzle Studio for browsing the tables.

- **[argon2](https://www.npmjs.com/package/argon2)** is a Node.js library for the Argon2 password hashing algorithm. It hashes every password with a random salt before it is stored. Its memory-hard design makes offline guessing expensive if the database ever leaks.

- **[NestJS Throttler](https://docs.nestjs.com/security/rate-limiting)** is the official rate-limiting package for NestJS. It limits repeated requests to sensitive auth endpoints. This slows down brute-force attempts and prevents signup from being used to send spam.

- **[Resend](https://resend.com/)** is an email API built for developers. It delivers the verification and password reset emails. Each message is rendered from a template and contains a time-limited, single-use link.

- **[Docker](https://www.docker.com/)** is a platform for running software in isolated containers. It runs the local Postgres database with one command. You don't need to install Postgres on your machine, and everyone gets the same setup.

## <a name="features">🔋 Features</a>

👉 **Signup with Email Verification**: New accounts are confirmed through a single-use link that expires in 24 hours.

👉 **Server-Side Sessions**: Sessions are stored in Postgres and can be revoked instantly by deleting them.

👉 **httpOnly Cookies**: The session ID lives in a cookie that JavaScript can't read, protecting it from token theft.

👉 **Secure Password Hashing**: Passwords are salted and hashed with argon2, and never returned in a response.

👉 **Hashed Tokens and Session IDs**: Only hashes are stored, so leaked database values can't be used as links or cookies.

👉 **Protected Routes**: An auth guard validates the session and loads the current user before a request goes through.

👉 **Real Logout**: Signing out deletes the session on the server and clears the cookie in the browser.

👉 **Password Reset**: Emailed reset links expire in one hour, work once, and end all of the user's existing sessions.

👉 **Password Change**: Signed-in users can update their password, which signs them out of every other session.

👉 **Rate Limiting**: Sensitive endpoints limit repeated attempts to slow down brute-force attacks.

👉 **CSRF Protection**: Defenses against forged requests from other websites that try to use a signed-in user's cookie.

👉 **Role-Based Access**: A roles guard restricts admin-only routes to users with the right role.

And many more, including code architecture and reusability.

## <a name="quick-start">🤸 Quick Start</a>

Follow these steps to set up the project locally on your machine.

**Prerequisites**

Make sure you have the following installed on your machine:

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/en) (24.15 or later, or 22.22 or later)
- [pnpm](https://pnpm.io/) 11 or later (`npm install -g pnpm`)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for the local Postgres database)

**Cloning the Repository**

```bash
git clone https://github.com/jsmastery-pro/nestjs-auth.git
cd nestjs-auth
```

**Installation**

Install the root, backend, and frontend dependencies with one command:

```bash
pnpm install
```

**Set Up Environment Variables**

Copy the example file to create `backend/.env`:

```bash
cp backend/.env.example backend/.env
```

Then make sure it contains the following:

```env
# Database (matches the local Docker setup)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/auth"

# Email
RESEND_API_KEY=
EMAIL_FROM="onboarding@resend.dev"

# Frontend
FRONTEND_URL="http://localhost:3001"

# API
PORT=3000
NODE_ENV=development
```

Replace the placeholder values with your real credentials. You can get these by signing up at: [**Resend**](https://resend.com/).

> Until you verify your own domain in Resend, emails can only be sent to the address you signed up with. Use that address when testing signup and password reset.

**Setting Up the Database**

Make sure Docker Desktop is running, then start Postgres and create the tables:

```bash
pnpm db:up
pnpm db:migrate
```

Prefer not to use Docker? Create a free Postgres database on [Neon](https://neon.tech/) or [Supabase](https://supabase.com/), add its connection string to `DATABASE_URL`, and skip `pnpm db:up`.

**Running the Project**

Start the API and the frontend together:

```bash
pnpm dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser to view the project. The API runs on [http://localhost:3000](http://localhost:3000).

The API logs `✅ Database connected` when it starts. If you change `backend/.env` later, restart the API, because watch mode doesn't reload on `.env` changes.

For the API endpoints and how each part works, see the [backend README](https://github.com/jsmastery-pro/nestjs-auth/blob/main/backend/README.md).

**Following along with the video?** The backend is the same code we write in the video, with two additions: CORS in `backend/src/main.ts` (the frontend runs on a different port, so the browser needs it), and `POST /auth/resend-verification`, the solution to the challenge from the email verification chapter. Try building it yourself first.

## <a name="troubleshooting">🛠️ Troubleshooting</a>

**Signup says "Internal server error"**
Check the API terminal. It's almost always Resend: on the free tier, emails only go to the address you signed up to Resend with. Nothing gets saved when the email fails, so sign up again with that address.

**Changed `.env` but nothing happened**
Watch mode doesn't reload on `.env` changes. Stop the API and start it again.

**An error about the Docker daemon**
Docker Desktop isn't running. Open it and try again.

**`The container name "/auth-postgres" is already in use`**
An older `auth-postgres` container exists on your machine, for example from building along with the video. Remove it with `docker rm -f auth-postgres`. Its data lives in a Docker volume, so removing the container doesn't delete it.

**Port 5432 is already in use**
A local Postgres is running. Stop it, or change the left port in `backend/docker-compose.yml` and in `DATABASE_URL`.

**A red warning on every `pnpm` command**
Your Node version is a bit old. Update to Node 24.15 or later.

## <a name="links">🔗 Assets</a>

Assets and snippets used in the project can be found in the **[video kit]()**.

<a href="" target="_blank">
  <img src="frontend/public/readme/readme-videokit.webp" alt="Video Kit Banner">
</a>

## <a name="more">🚀 More</a>

**Advance your skills with our Pro Course**

Enjoyed creating this project? Dive deeper into our PRO courses for a richer learning adventure. They're packed with
detailed explanations, cool features, and exercises to boost your skills. Give it a go!

<a href="https://jsmastery.com/course/agentic-engineering-course" target="_blank">
  <img src="frontend/public/readme/readme-jsmpro.webp" alt="Project Banner">
</a>