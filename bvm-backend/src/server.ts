import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { config } from './config.js';
import { authRouter } from './routes/auth.routes.js';
import { draftRouter } from './routes/draft.routes.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: config.allowedOrigin, // only your Angular app, not "*"
    credentials: true
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api', draftRouter);

app.listen(config.port, '127.0.0.1', () => {
  // Bound to localhost only by default - not reachable from outside
  // this machine unless you deliberately change the host below.
  console.log(`BVM Associates backend listening on http://127.0.0.1:${config.port}`);
});
