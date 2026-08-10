import { z } from 'zod';

const skillCategoryEnum = z.enum([
  'Programming Languages',
  'Frameworks',
  'Databases',
  'Cloud',
  'DevOps',
  'Tools',
  'Soft Skills',
  'Other',
]);

export const introductionSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  headline: z.string().trim().max(220).default(''),
  location: z.string().trim().max(120).default(''),
});

export const aboutInputSchema = z.object({
  summary: z.string().trim().max(4000).default(''),
  careerGoals: z.string().trim().max(2000).default(''),
  areasOfInterest: z.string().trim().max(2000).default(''),
  strengths: z.string().trim().max(2000).default(''),
  careerDirection: z.string().trim().max(2000).default(''),
});

export const experienceSchema = z.object({
  company: z.string().trim().min(1).max(160),
  title: z.string().trim().min(1).max(160),
  employmentType: z.string().trim().max(60).default(''),
  location: z.string().trim().max(120).default(''),
  startDate: z.string().trim().min(1),
  endDate: z.string().trim().nullable().default(null),
  current: z.boolean().default(false),
  responsibilities: z.string().trim().max(4000).default(''),
  achievements: z.string().trim().max(4000).default(''),
  technologies: z.array(z.string().trim().min(1)).default([]),
  order: z.number().int().default(0),
});

export const educationSchema = z.object({
  institution: z.string().trim().min(1).max(200),
  degree: z.string().trim().max(160).default(''),
  fieldOfStudy: z.string().trim().max(160).default(''),
  startDate: z.string().trim().default(''),
  endDate: z.string().trim().default(''),
  grade: z.string().trim().max(60).default(''),
  activities: z.string().trim().max(2000).default(''),
  description: z.string().trim().max(2000).default(''),
  order: z.number().int().default(0),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: skillCategoryEnum.default('Other'),
  source: z.enum(['user', 'ai']).default('user'),
});

export const projectSchema = z.object({
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().max(4000).default(''),
  role: z.string().trim().max(160).default(''),
  technologies: z.array(z.string().trim().min(1)).default([]),
  projectUrl: z.string().trim().max(500).default(''),
  githubUrl: z.string().trim().max(500).default(''),
  startDate: z.string().trim().default(''),
  endDate: z.string().trim().default(''),
  achievements: z.string().trim().max(2000).default(''),
  order: z.number().int().default(0),
});

export const certificationSchema = z.object({
  name: z.string().trim().min(1).max(200),
  organization: z.string().trim().min(1).max(200),
  issueDate: z.string().trim().default(''),
  expirationDate: z.string().trim().default(''),
  credentialId: z.string().trim().max(200).default(''),
  credentialUrl: z.string().trim().max(500).default(''),
  order: z.number().int().default(0),
});

export const updateIntroductionSchema = z.object({ body: introductionSchema });
export const updateAboutInputSchema = z.object({ body: aboutInputSchema });
export const createExperienceSchema = z.object({ body: experienceSchema });
export const updateExperienceSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: experienceSchema.partial(),
});
export const idParamSchema = z.object({ params: z.object({ id: z.string().min(1) }) });

export const createEducationSchema = z.object({ body: educationSchema });
export const updateEducationSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: educationSchema.partial(),
});

export const createProjectSchema = z.object({ body: projectSchema });
export const updateProjectSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: projectSchema.partial(),
});

export const createCertificationSchema = z.object({ body: certificationSchema });
export const updateCertificationSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: certificationSchema.partial(),
});

export const addSkillSchema = z.object({ body: skillSchema });
export const removeSkillSchema = z.object({ params: z.object({ name: z.string().min(1) }) });

export const reorderSchema = z.object({
  body: z.object({ orderedIds: z.array(z.string().min(1)).min(1) }),
});

export const approveContentSchema = z.object({
  body: z.object({
    section: z.enum(['headline', 'about', 'experience', 'project', 'education']),
    id: z.string().optional(),
    content: z.string().trim().min(1).max(6000),
  }),
});

export const checklistUpdateSchema = z.object({
  body: z.object({
    section: z.enum([
      'headline',
      'about',
      'experience',
      'education',
      'skills',
      'projects',
      'certifications',
    ]),
    completed: z.boolean(),
  }),
});
