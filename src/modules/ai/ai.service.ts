import type { ZodTypeAny, z } from 'zod';
import { openaiClient, OPENAI_MODEL } from '../../config/openai';
import { ApiError } from '../../utils/ApiError';
import { logger } from '../../utils/logger';
import { buildCacheKey, getCached, setCached } from './ai.cache';
import {
  aboutResponseSchema,
  certificationDescriptionResponseSchema,
  educationAnalysisResponseSchema,
  experienceAnalysisResponseSchema,
  experienceDescriptionResponseSchema,
  headlineResponseSchema,
  projectAnalysisResponseSchema,
  skillAnalysisResponseSchema,
} from './ai.schema';
import * as prompts from './ai.prompts';

async function generateStructured<S extends ZodTypeAny>(params: {
  userId: string;
  operation: string;
  prompt: string;
  schema: S;
  cachePayload: unknown;
}): Promise<z.infer<S>> {
  const cacheKey = buildCacheKey(params.userId, params.operation, params.cachePayload);
  const cached = await getCached<z.infer<S>>(cacheKey);
  if (cached) {
    logger.debug({ operation: params.operation }, 'AI cache hit');
    return cached;
  }

  let raw: string | null;
  try {
    const completion = await openaiClient.chat.completions.create({
      model: OPENAI_MODEL,
      messages: [{ role: 'user', content: params.prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.4,
    });
    raw = completion.choices[0]?.message?.content ?? null;
  } catch (err) {
    logger.error({ err, operation: params.operation }, 'OpenAI request failed');
    throw new ApiError('AI_GENERATION_FAILED', 'Unable to generate the profile section.');
  }

  if (!raw) {
    throw new ApiError('AI_GENERATION_FAILED', 'The AI service returned an empty response.');
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch (err) {
    logger.error({ err, operation: params.operation, raw }, 'AI response was not valid JSON');
    throw new ApiError('AI_GENERATION_FAILED', 'The AI service returned an unexpected response.');
  }

  const result = params.schema.safeParse(parsedJson);
  if (!result.success) {
    logger.error(
      { issues: result.error.issues, operation: params.operation },
      'AI response failed schema validation'
    );
    throw new ApiError('AI_GENERATION_FAILED', 'The AI service returned an unexpected response.');
  }

  await setCached(cacheKey, result.data);
  return result.data;
}

export async function generateHeadline(
  userId: string,
  input: Parameters<typeof prompts.buildHeadlinePrompt>[0]
) {
  return generateStructured({
    userId,
    operation: 'headline',
    prompt: prompts.buildHeadlinePrompt(input),
    schema: headlineResponseSchema,
    cachePayload: input,
  });
}

export async function generateAbout(
  userId: string,
  input: Parameters<typeof prompts.buildAboutPrompt>[0]
) {
  return generateStructured({
    userId,
    operation: 'about',
    prompt: prompts.buildAboutPrompt(input),
    schema: aboutResponseSchema,
    cachePayload: input,
  });
}

export async function analyzeExperience(
  userId: string,
  input: Parameters<typeof prompts.buildExperienceAnalysisPrompt>[0]
) {
  return generateStructured({
    userId,
    operation: 'experience-analysis',
    prompt: prompts.buildExperienceAnalysisPrompt(input),
    schema: experienceAnalysisResponseSchema,
    cachePayload: input,
  });
}

export async function generateExperienceDescription(
  userId: string,
  input: Parameters<typeof prompts.buildExperienceDescriptionPrompt>[0]
) {
  return generateStructured({
    userId,
    operation: 'experience-description',
    prompt: prompts.buildExperienceDescriptionPrompt(input),
    schema: experienceDescriptionResponseSchema,
    cachePayload: input,
  });
}

export async function recommendSkills(
  userId: string,
  input: Parameters<typeof prompts.buildSkillRecommendationPrompt>[0]
) {
  return generateStructured({
    userId,
    operation: 'skill-recommendation',
    prompt: prompts.buildSkillRecommendationPrompt(input),
    schema: skillAnalysisResponseSchema,
    cachePayload: input,
  });
}

export async function analyzeProject(
  userId: string,
  input: Parameters<typeof prompts.buildProjectAnalysisPrompt>[0]
) {
  return generateStructured({
    userId,
    operation: 'project-analysis',
    prompt: prompts.buildProjectAnalysisPrompt(input),
    schema: projectAnalysisResponseSchema,
    cachePayload: input,
  });
}

export async function analyzeEducation(
  userId: string,
  input: Parameters<typeof prompts.buildEducationAnalysisPrompt>[0]
) {
  return generateStructured({
    userId,
    operation: 'education-analysis',
    prompt: prompts.buildEducationAnalysisPrompt(input),
    schema: educationAnalysisResponseSchema,
    cachePayload: input,
  });
}

export async function generateCertificationDescription(
  userId: string,
  input: Parameters<typeof prompts.buildCertificationDescriptionPrompt>[0]
) {
  return generateStructured({
    userId,
    operation: 'certification-description',
    prompt: prompts.buildCertificationDescriptionPrompt(input),
    schema: certificationDescriptionResponseSchema,
    cachePayload: input,
  });
}
