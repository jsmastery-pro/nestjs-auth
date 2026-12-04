import { createHash, randomBytes } from 'crypto';

// A random, unguessable value. This raw value goes to the user
// (in a cookie or an email link) and is never stored.
export const generateToken = () => randomBytes(32).toString('hex');

// What we store in the database. If the DB leaks, these hashes
// can't be used as sessions or verification/reset links.
export const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');
