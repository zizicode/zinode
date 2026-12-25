import 'dotenv/config';
import { z } from 'zod';

export const env = z
  .object({
    PORT: z.coerce.number().default(3000),
    DATABASE_URL: z.string().default('postgresql://app:app@localhost:5432/app'),
  })
  .parse(process.env);
