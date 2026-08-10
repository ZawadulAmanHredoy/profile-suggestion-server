import { z } from 'zod';

/**
 * Every OpenAI response is parsed against one of these schemas before it is
 * ever returned to a client. A response that fails validation is treated as
 * AI_GENERATION_FAILED — we never pass raw/unchecked model output through.
 */

const insufficientOr = <T extends z.ZodTypeAny>(schema: T) =>
  z.union([schema, z.literal('insufficient_information')]);

export const headlineResponseSchema = z.object({
  headlineOptions: insufficientOr(z.array(z.string().min(1)).min(1).max(5)),
});

export const aboutResponseSchema = z.object({
  about: insufficientOr(z.string().min(1)),
});

const skillTierSchema = z.array(z.string().min(1)).default([]);

export const skillAnalysisResponseSchema = z.object({
  demonstrated: skillTierSchema,
  related: skillTierSchema,
  potential: skillTierSchema,
  considerLearning: skillTierSchema,
});

export const experienceAnalysisResponseSchema = z.object({
  description: insufficientOr(z.string().min(1)),
  skills: skillAnalysisResponseSchema,
});

export const experienceDescriptionResponseSchema = z.object({
  description: insufficientOr(z.string().min(1)),
});

export const projectAnalysisResponseSchema = z.object({
  description: insufficientOr(z.string().min(1)),
  keyContribution: insufficientOr(z.string().min(1)),
  relevantSkills: z.array(z.string().min(1)).default([]),
});

export const educationAnalysisResponseSchema = z.object({
  description: insufficientOr(z.string().min(1)),
  relatedSkills: z.array(z.string().min(1)).default([]),
});

export const certificationDescriptionResponseSchema = z.object({
  presentation: insufficientOr(z.string().min(1)),
});

export const fullProfileAnalysisResponseSchema = z.object({
  headlineOptions: z.array(z.string().min(1)).default([]),
  about: insufficientOr(z.string().min(1)),
  skillAnalysis: skillAnalysisResponseSchema,
});

export type HeadlineResponse = z.infer<typeof headlineResponseSchema>;
export type AboutResponse = z.infer<typeof aboutResponseSchema>;
export type SkillAnalysisResponse = z.infer<typeof skillAnalysisResponseSchema>;
export type ExperienceAnalysisResponse = z.infer<typeof experienceAnalysisResponseSchema>;
export type ExperienceDescriptionResponse = z.infer<typeof experienceDescriptionResponseSchema>;
export type ProjectAnalysisResponse = z.infer<typeof projectAnalysisResponseSchema>;
export type EducationAnalysisResponse = z.infer<typeof educationAnalysisResponseSchema>;
export type CertificationDescriptionResponse = z.infer<typeof certificationDescriptionResponseSchema>;
export type FullProfileAnalysisResponse = z.infer<typeof fullProfileAnalysisResponseSchema>;
