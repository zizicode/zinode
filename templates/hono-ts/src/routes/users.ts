import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { z } from 'zod';
import { db } from '../db/client.js';
import { users } from '../db/schema.js';

const createUser = z.object({ name: z.string().min(1) });

export const usersRoutes = new Hono()
  .get('/', async (c) => c.json(await db.select().from(users)))
  .post('/', zValidator('json', createUser), async (c) => {
    const [user] = await db.insert(users).values(c.req.valid('json')).returning();
    return c.json(user, 201);
  });
