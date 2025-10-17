import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default('gpt-4o'),
  OPENAI_TEMPERATURE: z.string().transform(Number).pipe(z.number().min(0).max(2)).default('0.7'),
  OPENAI_MAX_TOKENS: z.string().transform(Number).pipe(z.number().positive()).default('4000'),
  OPENAI_TIMEOUT_MS: z.string().transform(Number).pipe(z.number().positive()).default('60000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

export type Env = z.infer<typeof envSchema>;

const parseEnv = (): Env => {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('Environment variable validation failed:');
      error.errors.forEach((err) => {
        console.error(`  - ${err.path.join('.')}: ${err.message}`);
      });
    }
    throw new Error('Invalid environment configuration');
  }
};

export const env = parseEnv();

export const isOpenAIConfigured = (): boolean => {
  return !!env.OPENAI_API_KEY && env.OPENAI_API_KEY.length > 0;
};
