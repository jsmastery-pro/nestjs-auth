# Frontend

Next.js app for the auth API in `../backend`. Runs on http://localhost:3001.

All requests go from the browser straight to the API with `credentials: "include"`, so the httpOnly session cookie is sent automatically. See `lib/api.ts`.

Run it from the repo root with `pnpm dev`, or on its own:

```bash
pnpm install
pnpm dev
```

Optional: copy `.env.example` to `.env.local` if your API isn't on `http://localhost:3000`.
