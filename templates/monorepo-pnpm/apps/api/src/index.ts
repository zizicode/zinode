import { serve } from '@hono/node-server';
import { Hono } from 'hono';

const app = new Hono();
app.get('/api/health', (c) => c.json({ ok: true }));

serve({ fetch: app.fetch, port: 3000 });
console.log('API en http://localhost:3000/api/health');
