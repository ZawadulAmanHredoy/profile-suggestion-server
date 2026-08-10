import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth';
import { aiRateLimiter } from '../../middleware/rateLimiter';
import { validate } from '../../middleware/validate';
import { headlineRequestSchema } from './ai.schema.request';
import { idParamSchema as aiIdParamSchema } from './ai.schema.request';
import * as aiController from './ai.controller';

export const aiRouter = Router();

aiRouter.use(requireAuth, aiRateLimiter);

/**
 * @openapi
 * /api/ai/headline:
 *   post:
 *     tags: [AI]
 *     summary: Generate LinkedIn headline options from the user's profile
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Generated headline options }
 *       502: { description: AI generation failed, $ref: '#/components/schemas/ErrorResponse' }
 */
aiRouter.post('/headline', validate(headlineRequestSchema), aiController.generateHeadline);

/**
 * @openapi
 * /api/ai/about:
 *   post:
 *     tags: [AI]
 *     summary: Generate a LinkedIn About section from the user's profile
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Generated About section }
 */
aiRouter.post('/about', aiController.generateAbout);

/**
 * @openapi
 * /api/ai/experience/{id}:
 *   post:
 *     tags: [AI]
 *     summary: Analyze one experience entry and generate an improved description + skill tiers
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Analysis result }
 */
aiRouter.post('/experience/:id', validate(aiIdParamSchema), aiController.analyzeExperience);

/**
 * @openapi
 * /api/ai/experience/{id}/skills:
 *   post:
 *     tags: [AI]
 *     summary: Regenerate skill recommendations for one experience entry
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Skill recommendations }
 */
aiRouter.post('/experience/:id/skills', validate(aiIdParamSchema), aiController.recommendExperienceSkills);

/**
 * @openapi
 * /api/ai/project/{id}:
 *   post:
 *     tags: [AI]
 *     summary: Analyze and generate an optimized description for one project
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Project analysis result }
 */
aiRouter.post('/project/:id', validate(aiIdParamSchema), aiController.analyzeProject);

/**
 * @openapi
 * /api/ai/education/{id}:
 *   post:
 *     tags: [AI]
 *     summary: Generate a polished description for one education entry
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Education analysis result }
 */
aiRouter.post('/education/:id', validate(aiIdParamSchema), aiController.analyzeEducation);

/**
 * @openapi
 * /api/ai/certification/{id}:
 *   post:
 *     tags: [AI]
 *     summary: Generate a LinkedIn-ready presentation for one certification
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Certification presentation }
 */
aiRouter.post('/certification/:id', validate(aiIdParamSchema), aiController.generateCertificationDescription);

/**
 * @openapi
 * /api/ai/skills:
 *   post:
 *     tags: [AI]
 *     summary: Analyze the whole profile and classify skills as demonstrated/related/potential/consider-learning
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Full-profile skill analysis }
 */
aiRouter.post('/skills', aiController.analyzeFullProfile);

/**
 * @openapi
 * /api/ai/analyze:
 *   post:
 *     tags: [AI]
 *     summary: Run headline + about + skill analysis together for a first-pass AI review
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Combined AI analysis }
 */
aiRouter.post('/analyze', aiController.analyzeFullProfile);
