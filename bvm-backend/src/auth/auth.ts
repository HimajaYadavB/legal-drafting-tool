import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';

/**
 * There is exactly one account (your dad's). No signup endpoint exists
 * on purpose - the username/password-hash pair lives in .env, set once
 * during setup. See .env.example for how to generate the hash.
 */

export function verifyCredentials(username: string, password: string): boolean {
  if (username !== config.advocateUsername) return false;
  return bcrypt.compareSync(password, config.advocatePasswordHash);
}

export function issueToken(username: string): string {
  return jwt.sign({ sub: username }, config.jwtSecret, { expiresIn: '12h' });
}

export function verifyToken(token: string): { sub: string } | null {
  try {
    return jwt.verify(token, config.jwtSecret) as { sub: string };
  } catch {
    return null;
  }
}
