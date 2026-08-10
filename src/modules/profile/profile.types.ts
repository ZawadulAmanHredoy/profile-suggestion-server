export type SkillCategory =
  | 'Programming Languages'
  | 'Frameworks'
  | 'Databases'
  | 'Cloud'
  | 'DevOps'
  | 'Tools'
  | 'Soft Skills'
  | 'Other';

export interface SkillEntry {
  name: string;
  category: SkillCategory;
  source: 'user' | 'ai';
}

export interface SkillAnalysis {
  demonstrated: string[];
  related: string[];
  potential: string[];
  considerLearning: string[];
}

export interface AiSuggestions {
  headlineOptions: string[];
  about: string | null;
  skillAnalysis: SkillAnalysis | null;
  generatedAt: string | null;
  model: string | null;
}

export interface LinkedinUpdateChecklist {
  headline: boolean;
  about: boolean;
  experience: boolean;
  education: boolean;
  skills: boolean;
  projects: boolean;
  certifications: boolean;
}
