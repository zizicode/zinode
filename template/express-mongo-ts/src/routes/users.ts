import { Router } from 'express';
import { z } from 'zod';
import { User } from '../models/user.js';

const createUser = z.object({ name: z.string().min(1) });
export const usersRouter = Router();

usersRouter.get('/', async (_req, res) => {
  res.json(await User.find().lean());
});

usersRouter.post('/', async (req, res) => {
  const body = createUser.safeParse(req.body);
  if (!body.success) return void res.status(400).json({ errors: body.error.issues });
  res.status(201).json(await User.create(body.data));
});
