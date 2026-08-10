import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { ApiError } from '../../utils/ApiError';
import { getOrCreateProfile } from '../profile/profile.service';
import * as profileService from '../profile/profile.service';
import * as aiService from './ai.service';

function requireUserId(req: Request): string {
  if (!req.user) throw ApiError.unauthorized();
  return req.user.sub;
}

/** "insufficient_information" from the model is surfaced as null, never as literal text content. */
function resolveText(value: string | 'insufficient_information'): string | null {
  return value === 'insufficient_information' ? null : value;
}

const EMPTY_ABOUT_INPUT = {
  summary: '',
  careerGoals: '',
  areasOfInterest: '',
  strengths: '',
  careerDirection: '',
};

function requireAboutInput(profile: {
  about: { userInput?: typeof EMPTY_ABOUT_INPUT | null };
}): typeof EMPTY_ABOUT_INPUT {
  return profile.about.userInput ?? EMPTY_ABOUT_INPUT;
}

export const generateHeadline = asyncHandler(async (req: Request, res: Response) => {
  const userId = requireUserId(req);
  const profile = await getOrCreateProfile(userId);
  const topSkills = profile.skills.slice(0, 8).map((s) => s.name);
  const experienceSummary = profile.experiences
    .map((e) => `${e.title} at ${e.company}: ${e.responsibilities}`)
    .join(' | ');

  const result = await aiService.generateHeadline(userId, {
    firstName: profile.introduction.firstName,
    lastName: profile.introduction.lastName,
    currentTitle: req.body.currentTitle || profile.experiences[0]?.title || '',
    topSkills,
    experienceSummary,
  });

  const options = result.headlineOptions === 'insufficient_information' ? [] : result.headlineOptions;
  if (options.length === 0) {
    throw new ApiError(
      'AI_GENERATION_FAILED',
      'Not enough profile information to generate a headline yet. Add a title or some skills first.'
    );
  }

  const updated = await profileService.saveHeadlineSuggestions(userId, options);
  res.status(200).json({ success: true, data: { headlineOptions: options, profile: updated } });
});

export const generateAbout = asyncHandler(async (req: Request, res: Response) => {
  const userId = requireUserId(req);
  const profile = await getOrCreateProfile(userId);
  const experienceHighlights = profile.experiences
    .map((e) => `${e.title} at ${e.company}`)
    .join(', ');

  const aboutInput = requireAboutInput(profile);
  const result = await aiService.generateAbout(userId, {
    firstName: profile.introduction.firstName,
    summary: aboutInput.summary,
    careerGoals: aboutInput.careerGoals,
    areasOfInterest: aboutInput.areasOfInterest,
    strengths: aboutInput.strengths,
    careerDirection: aboutInput.careerDirection,
    experienceHighlights,
  });

  const about = resolveText(result.about);
  if (!about) {
    throw new ApiError(
      'AI_GENERATION_FAILED',
      'Not enough information to generate an About section yet. Fill in your professional summary or career goals first.'
    );
  }

  const updated = await profileService.saveAboutSuggestion(userId, about);
  res.status(200).json({ success: true, data: { about, profile: updated } });
});

export const analyzeExperience = asyncHandler(async (req: Request, res: Response) => {
  const userId = requireUserId(req);
  const profile = await getOrCreateProfile(userId);
  const experience = profile.experiences.id(req.params.id as string);
  if (!experience) throw ApiError.notFound('Experience not found');

  const existingSkills = profile.skills.map((s) => s.name);
  const result = await aiService.analyzeExperience(userId, {
    title: experience.title,
    company: experience.company,
    responsibilities: experience.responsibilities,
    achievements: experience.achievements,
    technologies: experience.technologies,
    existingSkills,
  });

  const description = resolveText(result.description);
  if (!description) {
    throw new ApiError(
      'AI_GENERATION_FAILED',
      'Not enough detail in this experience to generate a description. Add some responsibilities first.'
    );
  }

  const updated = await profileService.saveExperienceAiGenerated(userId, experience.id as string, {
    description,
    demonstratedSkills: result.skills.demonstrated,
    relatedSkills: result.skills.related,
    considerLearning: result.skills.considerLearning,
  });

  res.status(200).json({
    success: true,
    data: { description, skills: result.skills, profile: updated },
  });
});

export const recommendExperienceSkills = asyncHandler(async (req: Request, res: Response) => {
  const userId = requireUserId(req);
  const profile = await getOrCreateProfile(userId);
  const experience = profile.experiences.id(req.params.id as string);
  if (!experience) throw ApiError.notFound('Experience not found');

  const existingSkills = profile.skills.map((s) => s.name);
  const result = await aiService.recommendSkills(userId, {
    contextLabel: `Experience: ${experience.title} at ${experience.company}`,
    text: `${experience.responsibilities}\n${experience.achievements}`,
    technologies: experience.technologies,
    existingSkills,
  });

  const updated = await profileService.saveExperienceAiGenerated(userId, experience.id as string, {
    description: experience.aiGenerated?.description ?? '',
    demonstratedSkills: result.demonstrated,
    relatedSkills: result.related,
    considerLearning: result.considerLearning,
  });

  res.status(200).json({ success: true, data: { skills: result, profile: updated } });
});

export const analyzeProject = asyncHandler(async (req: Request, res: Response) => {
  const userId = requireUserId(req);
  const profile = await getOrCreateProfile(userId);
  const project = profile.projects.id(req.params.id as string);
  if (!project) throw ApiError.notFound('Project not found');

  const result = await aiService.analyzeProject(userId, {
    name: project.name,
    description: project.description,
    role: project.role,
    technologies: project.technologies,
    achievements: project.achievements,
  });

  const description = resolveText(result.description);
  if (!description) {
    throw new ApiError(
      'AI_GENERATION_FAILED',
      'Not enough detail in this project to generate a description yet.'
    );
  }

  const updated = await profileService.saveProjectAiGenerated(userId, project.id as string, {
    description,
    relevantSkills: result.relevantSkills,
  });

  res.status(200).json({
    success: true,
    data: {
      description,
      keyContribution: resolveText(result.keyContribution),
      relevantSkills: result.relevantSkills,
      profile: updated,
    },
  });
});

export const analyzeEducation = asyncHandler(async (req: Request, res: Response) => {
  const userId = requireUserId(req);
  const profile = await getOrCreateProfile(userId);
  const education = profile.education.id(req.params.id as string);
  if (!education) throw ApiError.notFound('Education not found');

  const result = await aiService.analyzeEducation(userId, {
    institution: education.institution,
    degree: education.degree,
    fieldOfStudy: education.fieldOfStudy,
    activities: education.activities,
    description: education.description,
  });

  const description = resolveText(result.description);
  if (!description) {
    throw new ApiError(
      'AI_GENERATION_FAILED',
      'Not enough detail in this education entry to generate a description yet.'
    );
  }

  const updated = await profileService.saveEducationAiGenerated(userId, education.id as string, {
    description,
    relatedSkills: result.relatedSkills,
  });

  res.status(200).json({ success: true, data: { description, relatedSkills: result.relatedSkills, profile: updated } });
});

export const generateCertificationDescription = asyncHandler(async (req: Request, res: Response) => {
  const userId = requireUserId(req);
  const profile = await getOrCreateProfile(userId);
  const certification = profile.certifications.id(req.params.id as string);
  if (!certification) throw ApiError.notFound('Certification not found');

  const result = await aiService.generateCertificationDescription(userId, {
    name: certification.name,
    organization: certification.organization,
    credentialId: certification.credentialId,
  });

  const presentation = resolveText(result.presentation);
  if (!presentation) {
    throw new ApiError('AI_GENERATION_FAILED', 'Unable to generate a presentation for this certification.');
  }

  const updated = await profileService.saveCertificationAiGenerated(userId, certification.id as string, {
    presentation,
  });

  res.status(200).json({ success: true, data: { presentation, profile: updated } });
});

export const analyzeFullProfile = asyncHandler(async (req: Request, res: Response) => {
  const userId = requireUserId(req);
  const profile = await getOrCreateProfile(userId);

  const existingSkills = profile.skills.map((s) => s.name);
  const allText = [
    ...profile.experiences.map((e) => `${e.title} at ${e.company}: ${e.responsibilities} ${e.achievements}`),
    ...profile.projects.map((p) => `${p.name}: ${p.description} ${p.achievements}`),
  ].join('\n');
  const allTechnologies = [
    ...profile.experiences.flatMap((e) => e.technologies),
    ...profile.projects.flatMap((p) => p.technologies),
  ];

  const [headlineResult, aboutResult, skillsResult] = await Promise.all([
    aiService.generateHeadline(userId, {
      firstName: profile.introduction.firstName,
      lastName: profile.introduction.lastName,
      currentTitle: req.body?.currentTitle || profile.experiences[0]?.title || '',
      topSkills: existingSkills.slice(0, 8),
      experienceSummary: allText,
    }),
    aiService.generateAbout(userId, {
      firstName: profile.introduction.firstName,
      summary: requireAboutInput(profile).summary,
      careerGoals: requireAboutInput(profile).careerGoals,
      areasOfInterest: requireAboutInput(profile).areasOfInterest,
      strengths: requireAboutInput(profile).strengths,
      careerDirection: requireAboutInput(profile).careerDirection,
      experienceHighlights: allText,
    }),
    aiService.recommendSkills(userId, {
      contextLabel: 'Entire profile (all experience and projects)',
      text: allText,
      technologies: [...new Set(allTechnologies)],
      existingSkills,
    }),
  ]);

  const headlineOptions =
    headlineResult.headlineOptions === 'insufficient_information' ? [] : headlineResult.headlineOptions;
  const about = resolveText(aboutResult.about);

  if (headlineOptions.length > 0) {
    await profileService.saveHeadlineSuggestions(userId, headlineOptions);
  }
  if (about) {
    await profileService.saveAboutSuggestion(userId, about);
  }
  const updated = await profileService.saveSkillAnalysis(userId, skillsResult);

  res.status(200).json({
    success: true,
    data: {
      headlineOptions,
      about,
      skillAnalysis: skillsResult,
      profile: updated,
    },
  });
});
