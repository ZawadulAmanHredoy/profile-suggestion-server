import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth';
import { validate } from '../../middleware/validate';
import * as profileController from './profile.controller';
import {
  addSkillSchema,
  approveContentSchema,
  checklistUpdateSchema,
  createCertificationSchema,
  createEducationSchema,
  createExperienceSchema,
  createProjectSchema,
  idParamSchema,
  removeSkillSchema,
  reorderSchema,
  updateAboutInputSchema,
  updateCertificationSchema,
  updateEducationSchema,
  updateExperienceSchema,
  updateIntroductionSchema,
  updateProjectSchema,
} from './profile.schema';

export const profileRouter = Router();

profileRouter.use(requireAuth);

/**
 * @openapi
 * /api/profile:
 *   get:
 *     tags: [Profile]
 *     summary: Get (or lazily create) the authenticated user's profile
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: The user's profile and completion status }
 *   put:
 *     tags: [Profile]
 *     summary: Update the introduction section
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Updated profile }
 */
profileRouter.get('/', profileController.getProfile);
profileRouter.put('/', validate(updateIntroductionSchema), profileController.updateIntroduction);
profileRouter.put('/about', validate(updateAboutInputSchema), profileController.updateAbout);

profileRouter.post('/experiences', validate(createExperienceSchema), profileController.addExperience);
profileRouter.put('/experiences/reorder', validate(reorderSchema), profileController.reorderExperiences);
profileRouter.put('/experiences/:id', validate(updateExperienceSchema), profileController.updateExperience);
profileRouter.delete('/experiences/:id', validate(idParamSchema), profileController.removeExperience);

profileRouter.post('/education', validate(createEducationSchema), profileController.addEducation);
profileRouter.put('/education/:id', validate(updateEducationSchema), profileController.updateEducation);
profileRouter.delete('/education/:id', validate(idParamSchema), profileController.removeEducation);

profileRouter.post('/projects', validate(createProjectSchema), profileController.addProject);
profileRouter.put('/projects/:id', validate(updateProjectSchema), profileController.updateProject);
profileRouter.delete('/projects/:id', validate(idParamSchema), profileController.removeProject);

profileRouter.post(
  '/certifications',
  validate(createCertificationSchema),
  profileController.addCertification
);
profileRouter.put(
  '/certifications/:id',
  validate(updateCertificationSchema),
  profileController.updateCertification
);
profileRouter.delete(
  '/certifications/:id',
  validate(idParamSchema),
  profileController.removeCertification
);

profileRouter.post('/skills', validate(addSkillSchema), profileController.addSkill);
profileRouter.delete('/skills/:name', validate(removeSkillSchema), profileController.removeSkill);

/**
 * @openapi
 * /api/profile/approved:
 *   put:
 *     tags: [Profile]
 *     summary: Store the user's final, approved version of an AI-generated section
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Updated profile }
 */
profileRouter.put('/approved', validate(approveContentSchema), profileController.approveContent);

profileRouter.put('/checklist', validate(checklistUpdateSchema), profileController.updateChecklist);
