import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { usersRouter } from './routes/users.js';

export const app = express();
app.use(helmet(), cors({ origin: 'http://localhost:5173' }), express.json());
app.get('/health', (_req, res) => {
  res.json({ ok: true });
});
app.use('/users', usersRouter);
