import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  GITHUB_TOKEN: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default('gpt-4o-mini')
});

export const config = envSchema.parse(process.env);
