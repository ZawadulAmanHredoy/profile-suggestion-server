export interface ProfileContextForAI {
  introduction: {
    firstName: string;
    lastName: string;
    headline: string;
    location: string;
  };
  aboutInput: {
    summary: string;
    careerGoals: string;
    areasOfInterest: string;
    strengths: string;
    careerDirection: string;
  };
  experiences: Array<{
    company: string;
    title: string;
    employmentType: string;
    responsibilities: string;
    achievements: string;
    technologies: string[];
  }>;
  education: Array<{
    institution: string;
    degree: string;
    fieldOfStudy: string;
    activities: string;
    description: string;
  }>;
  skills: Array<{ name: string; category: string }>;
  projects: Array<{
    name: string;
    description: string;
    role: string;
    technologies: string[];
    achievements: string;
  }>;
  certifications: Array<{ name: string; organization: string }>;
}
