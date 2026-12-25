import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import { usersRoutes } from './routes/users.js';

export async function buildApp() {
  const app = Fastify({ logger: true });
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  await app.register(helmet);
  await app.register(cors, { origin: 'http://localhost:5173' });
  app.get('/health', async () => ({ ok: true }));
  await app.register(usersRoutes, { prefix: '/users' });

  return app;
}
