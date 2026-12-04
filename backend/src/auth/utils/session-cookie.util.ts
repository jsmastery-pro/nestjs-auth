import type { CookieOptions } from 'express';

export const SESSION_COOKIE = 'session_id';
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export const sessionCookieOptions = (): CookieOptions => ({
  httpOnly: true, // JavaScript can't read it (XSS can't steal it)
  secure: process.env.NODE_ENV === 'production', // HTTPS only in production
  sameSite: 'lax', // not sent on cross-site POSTs (CSRF defense)
  path: '/',
});
