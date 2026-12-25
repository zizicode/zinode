import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { db } from '../db/client.js';
import { users } from '../db/schema.js';

export const usersRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get('/', async () => db.select().from(users));

  app.post('/', { schema: { body: z.object({ name: z.string().min(1) }) } }, async (req, reply) => {
    const [user] = await db.insert(users).values(req.body).returning();
    return reply.code(201).send(user);
  });
};
