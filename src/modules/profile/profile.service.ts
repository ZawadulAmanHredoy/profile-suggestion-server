import { ApiError } from '../../utils/ApiError';
import { ProfileModel, type ProfileDocument } from './profile.model';
import type {
  aboutInputSchema,
  certificationSchema,
  educationSchema,
  experienceSchema,
  introductionSchema,
  projectSchema,
  skillSchema,
} from './profile.schema';
import type { z } from 'zod';

type IntroductionInput = z.infer<typeof introductionSchema>;
type AboutInput = z.infer<typeof aboutInputSchema>;
type ExperienceInput = z.infer<typeof experienceSchema>;
type EducationInput = z.infer<typeof educationSchema>;
type ProjectInput = z.infer<typeof projectSchema>;
type CertificationInput = z.infer<typeof certificationSchema>;
type SkillInput = z.infer<typeof skillSchema>;

export async function getOrCreateProfile(userId: string): Promise<ProfileDocument> {
  let profile = await ProfileModel.findOne({ userId });
  if (!profile) {
    profile = await ProfileModel.create({ userId });
  }
  return profile;
}

async function findOwnedProfile(userId: string): Promise<ProfileDocument> {
  const profile = await ProfileModel.findOne({ userId });
  if (!profile) throw ApiError.notFound('Profile not found');
  return profile;
}

export async function updateIntroduction(
  userId: string,
  input: IntroductionInput
): Promise<ProfileDocument> {
  const profile = await getOrCreateProfile(userId);
  profile.introduction = input;
  await profile.save();
  return profile;
}

export async function updateAboutInput(userId: string, input: AboutInput): Promise<ProfileDocument> {
  const profile = await getOrCreateProfile(userId);
  profile.about.userInput = input;
  await profile.save();
  return profile;
}

// --- Experiences ---

export async function addExperience(
  userId: string,
  input: ExperienceInput
): Promise<ProfileDocument> {
  const profile = await getOrCreateProfile(userId);
  profile.experiences.push({ ...input, order: profile.experiences.length });
  await profile.save();
  return profile;
}

export async function updateExperience(
  userId: string,
  experienceId: string,
  input: Partial<ExperienceInput>
): Promise<ProfileDocument> {
  const profile = await findOwnedProfile(userId);
  const experience = profile.experiences.id(experienceId);
  if (!experience) throw ApiError.notFound('Experience not found');
  Object.assign(experience, input);
  await profile.save();
  return profile;
}

export async function removeExperience(userId: string, experienceId: string): Promise<ProfileDocument> {
  const profile = await findOwnedProfile(userId);
  const experience = profile.experiences.id(experienceId);
  if (!experience) throw ApiError.notFound('Experience not found');
  experience.deleteOne();
  await profile.save();
  return profile;
}

export async function reorderExperiences(
  userId: string,
  orderedIds: string[]
): Promise<ProfileDocument> {
  const profile = await findOwnedProfile(userId);
  orderedIds.forEach((id, index) => {
    const experience = profile.experiences.id(id);
    if (experience) experience.order = index;
  });
  await profile.save();
  return profile;
}

// --- Education ---

export async function addEducation(userId: string, input: EducationInput): Promise<ProfileDocument> {
  const profile = await getOrCreateProfile(userId);
  profile.education.push({ ...input, order: profile.education.length });
  await profile.save();
  return profile;
}

export async function updateEducation(
  userId: string,
  educationId: string,
  input: Partial<EducationInput>
): Promise<ProfileDocument> {
  const profile = await findOwnedProfile(userId);
  const education = profile.education.id(educationId);
  if (!education) throw ApiError.notFound('Education not found');
  Object.assign(education, input);
  await profile.save();
  return profile;
}

export async function removeEducation(userId: string, educationId: string): Promise<ProfileDocument> {
  const profile = await findOwnedProfile(userId);
  const education = profile.education.id(educationId);
  if (!education) throw ApiError.notFound('Education not found');
  education.deleteOne();
  await profile.save();
  return profile;
}

// --- Projects ---

export async function addProject(userId: string, input: ProjectInput): Promise<ProfileDocument> {
  const profile = await getOrCreateProfile(userId);
  profile.projects.push({ ...input, order: profile.projects.length });
  await profile.save();
  return profile;
}

export async function updateProject(
  userId: string,
  projectId: string,
  input: Partial<ProjectInput>
): Promise<ProfileDocument> {
  const profile = await findOwnedProfile(userId);
  const project = profile.projects.id(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  Object.assign(project, input);
  await profile.save();
  return profile;
}

export async function removeProject(userId: string, projectId: string): Promise<ProfileDocument> {
  const profile = await findOwnedProfile(userId);
  const project = profile.projects.id(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  project.deleteOne();
  await profile.save();
  return profile;
}

// --- Certifications ---

export async function addCertification(
  userId: string,
  input: CertificationInput
): Promise<ProfileDocument> {
  const profile = await getOrCreateProfile(userId);
  profile.certifications.push({ ...input, order: profile.certifications.length });
  await profile.save();
  return profile;
}

export async function updateCertification(
  userId: string,
  certificationId: string,
  input: Partial<CertificationInput>
): Promise<ProfileDocument> {
  const profile = await findOwnedProfile(userId);
  const certification = profile.certifications.id(certificationId);
  if (!certification) throw ApiError.notFound('Certification not found');
  Object.assign(certification, input);
  await profile.save();
  return profile;
}

export async function removeCertification(
  userId: string,
  certificationId: string
): Promise<ProfileDocument> {
  const profile = await findOwnedProfile(userId);
  const certification = profile.certifications.id(certificationId);
  if (!certification) throw ApiError.notFound('Certification not found');
  certification.deleteOne();
  await profile.save();
  return profile;
}

// --- Skills ---

export async function addSkill(userId: string, input: SkillInput): Promise<ProfileDocument> {
  const profile = await getOrCreateProfile(userId);
  const alreadyExists = profile.skills.some(
    (s) => s.name.toLowerCase() === input.name.toLowerCase()
  );
  if (!alreadyExists) {
    profile.skills.push(input);
    await profile.save();
  }
  return profile;
}

export async function removeSkill(userId: string, name: string): Promise<ProfileDocument> {
  const profile = await findOwnedProfile(userId);
  profile.skills = profile.skills.filter((s) => s.name.toLowerCase() !== name.toLowerCase()) as typeof profile.skills;
  await profile.save();
  return profile;
}

// --- Approval & checklist ---

export async function approveContent(
  userId: string,
  section: 'headline' | 'about' | 'experience' | 'project' | 'education',
  content: string,
  id?: string
): Promise<ProfileDocument> {
  const profile = await findOwnedProfile(userId);

  if (section === 'headline') {
    profile.approvedContent.headline = content;
  } else if (section === 'about') {
    profile.approvedContent.about = content;
    profile.about.approved = content;
  } else if (section === 'experience') {
    if (!id) throw ApiError.validation('id is required to approve an experience description');
    const experience = profile.experiences.id(id);
    if (!experience) throw ApiError.notFound('Experience not found');
    experience.approvedDescription = content;
  } else if (section === 'project') {
    if (!id) throw ApiError.validation('id is required to approve a project description');
    const project = profile.projects.id(id);
    if (!project) throw ApiError.notFound('Project not found');
    project.approvedDescription = content;
  } else if (section === 'education') {
    if (!id) throw ApiError.validation('id is required to approve an education description');
    const education = profile.education.id(id);
    if (!education) throw ApiError.notFound('Education not found');
    education.approvedDescription = content;
  }

  await profile.save();
  return profile;
}

export async function updateChecklist(
  userId: string,
  section: keyof ProfileDocument['linkedinUpdateChecklist'],
  completed: boolean
): Promise<ProfileDocument> {
  const profile = await findOwnedProfile(userId);
  profile.linkedinUpdateChecklist[section] = completed;
  await profile.save();
  return profile;
}

// --- AI result persistence (called from modules/ai after a generation succeeds) ---

export async function saveHeadlineSuggestions(
  userId: string,
  headlineOptions: string[]
): Promise<ProfileDocument> {
  const profile = await getOrCreateProfile(userId);
  profile.aiSuggestions.headlineOptions = headlineOptions;
  profile.aiSuggestions.generatedAt = new Date();
  await profile.save();
  return profile;
}

export async function saveAboutSuggestion(userId: string, about: string): Promise<ProfileDocument> {
  const profile = await getOrCreateProfile(userId);
  profile.about.aiGenerated = about;
  profile.aiSuggestions.about = about;
  profile.aiSuggestions.generatedAt = new Date();
  await profile.save();
  return profile;
}

export async function saveSkillAnalysis(
  userId: string,
  analysis: {
    demonstrated: string[];
    related: string[];
    potential: string[];
    considerLearning: string[];
  }
): Promise<ProfileDocument> {
  const profile = await getOrCreateProfile(userId);
  profile.aiSuggestions.skillAnalysis = analysis;
  profile.aiSuggestions.generatedAt = new Date();
  await profile.save();
  return profile;
}

export async function saveExperienceAiGenerated(
  userId: string,
  experienceId: string,
  data: {
    description: string;
    demonstratedSkills: string[];
    relatedSkills: string[];
    considerLearning: string[];
  }
): Promise<ProfileDocument> {
  const profile = await findOwnedProfile(userId);
  const experience = profile.experiences.id(experienceId);
  if (!experience) throw ApiError.notFound('Experience not found');
  experience.aiGenerated = data;
  await profile.save();
  return profile;
}

export async function saveProjectAiGenerated(
  userId: string,
  projectId: string,
  data: { description: string; relevantSkills: string[] }
): Promise<ProfileDocument> {
  const profile = await findOwnedProfile(userId);
  const project = profile.projects.id(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  project.aiGenerated = data;
  await profile.save();
  return profile;
}

export async function saveEducationAiGenerated(
  userId: string,
  educationId: string,
  data: { description: string; relatedSkills: string[] }
): Promise<ProfileDocument> {
  const profile = await findOwnedProfile(userId);
  const education = profile.education.id(educationId);
  if (!education) throw ApiError.notFound('Education not found');
  education.aiGenerated = data;
  await profile.save();
  return profile;
}

export async function saveCertificationAiGenerated(
  userId: string,
  certificationId: string,
  data: { presentation: string }
): Promise<ProfileDocument> {
  const profile = await findOwnedProfile(userId);
  const certification = profile.certifications.id(certificationId);
  if (!certification) throw ApiError.notFound('Certification not found');
  certification.aiGenerated = data;
  await profile.save();
  return profile;
}

export function calculateCompletion(profile: ProfileDocument): {
  percentage: number;
  sections: Record<string, boolean>;
} {
  const sections: Record<string, boolean> = {
    introduction: Boolean(profile.introduction.firstName && profile.introduction.lastName),
    about: Boolean(profile.about.userInput?.summary || profile.about.aiGenerated),
    experience: profile.experiences.length > 0,
    education: profile.education.length > 0,
    skills: profile.skills.length > 0,
    projects: profile.projects.length > 0,
    certifications: profile.certifications.length > 0,
  };

  const complete = Object.values(sections).filter(Boolean).length;
  const percentage = Math.round((complete / Object.keys(sections).length) * 100);

  return { percentage, sections };
}
