import { Router } from 'express';
import { verifyCredentials, issueToken } from '../auth/auth.js';

export const authRouter = Router();

authRouter.post('/login', (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  if (!verifyCredentials(username, password)) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = issueToken(username);

  res.cookie('session', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 12 * 60 * 60 * 1000
  });

  res.json({ message: 'Logged in' });
});

authRouter.post('/logout', (req, res) => {
  res.clearCookie('session');
  res.json({ message: 'Logged out' });
});
