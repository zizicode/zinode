import { Hono } from 'hono';
import { usersRoutes } from './routes/users.js';

export const app = new Hono()
  .get('/health', (c) => c.json({ ok: true }))
  .route('/users', usersRoutes);

export type AppType = typeof app;
