import 'dotenv/config';
import { z } from 'zod';

export const env = z
  .object({
    PORT: z.coerce.number().default(3000),
    MONGODB_URI: z.string().default('mongodb://localhost:27017/app'),
  })
  .parse(process.env);
