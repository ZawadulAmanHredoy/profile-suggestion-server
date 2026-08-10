import { z } from 'zod';

export const idParamSchema = z.object({ params: z.object({ id: z.string().min(1) }) });

export const headlineRequestSchema = z.object({
  body: z.object({
    currentTitle: z.string().trim().max(160).default(''),
  }),
});

export const aboutRequestSchema = z.object({
  body: z.object({}).optional(),
});
