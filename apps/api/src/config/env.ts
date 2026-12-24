import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  AGORA_APP_ID: z.string().trim().optional().default(''),
  AGORA_APP_CERTIFICATE: z.string().trim().optional().default(''),
});

export const env = envSchema.parse(process.env);

export function isAgoraConfigured(): boolean {
  return Boolean(env.AGORA_APP_ID && env.AGORA_APP_CERTIFICATE);
}
