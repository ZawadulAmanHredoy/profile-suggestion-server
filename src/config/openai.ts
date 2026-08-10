import OpenAI from 'openai';
import { env } from './env';

/**
 * Server-side only OpenAI client. OPENAI_API_KEY must never be sent to the
 * frontend — this module is only ever imported from modules/ai.
 */
export const openaiClient = new OpenAI({
  apiKey: env.OPENAI_API_KEY,
});

export const OPENAI_MODEL = env.OPENAI_MODEL;
