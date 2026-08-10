/**
 * One prompt builder per AI operation. Deliberately not a single mega-prompt —
 * see architecture.md §5. Every prompt reuses ANTI_HALLUCINATION_RULES and asks
 * for a single, minimal JSON shape.
 */

export const ANTI_HALLUCINATION_RULES = `
You are an assistant that helps rewrite and analyze a real person's professional
information for their LinkedIn profile. You must use ONLY the information the user
supplied below. Never invent or assume:
- companies, job titles, employers, or dates
- degrees, schools, or fields of study
- certifications or credential details
- skills the user did not state or that are not clearly demonstrated by their own text
- achievements, outcomes, or numerical metrics (percentages, dollar amounts, team sizes,
  time saved, etc.) that the user did not explicitly provide
- responsibilities or technologies not mentioned by the user

If the user's input for a requested field is too sparse to produce a meaningful,
truthful result, return the exact string "insufficient_information" for that field
instead of fabricating content. Never pad output with generic filler achievements.

Preserve any metrics, numbers, or specific facts the user did provide — do not alter
or round them. Keep tone professional, natural, and suitable for LinkedIn; avoid
generic AI-sounding phrases like "results-driven professional" unless the user's own
words support that framing.

Respond with ONLY a single valid JSON object matching the requested shape. No markdown
fences, no commentary before or after the JSON.
`.trim();

export function buildHeadlinePrompt(input: {
  firstName: string;
  lastName: string;
  currentTitle: string;
  topSkills: string[];
  experienceSummary: string;
}): string {
  return `${ANTI_HALLUCINATION_RULES}

Task: generateHeadline

User: ${input.firstName} ${input.lastName}
Current/most recent title: ${input.currentTitle || 'insufficient_information'}
Top skills provided: ${input.topSkills.join(', ') || 'none provided'}
Experience summary: ${input.experienceSummary || 'none provided'}

Generate 3-5 distinct, LinkedIn-ready headline options (each under 220 characters,
LinkedIn's headline limit). Vary the style (title-focused, skills-focused, specialization-
focused) but every option must only use the title/skills/experience actually provided.

Respond as JSON: { "headlineOptions": string[] }`;
}

export function buildAboutPrompt(input: {
  firstName: string;
  summary: string;
  careerGoals: string;
  areasOfInterest: string;
  strengths: string;
  careerDirection: string;
  experienceHighlights: string;
}): string {
  return `${ANTI_HALLUCINATION_RULES}

Task: generateAbout

User: ${input.firstName}
Professional summary (user-provided): ${input.summary || 'none provided'}
Career goals: ${input.careerGoals || 'none provided'}
Areas of interest: ${input.areasOfInterest || 'none provided'}
Professional strengths: ${input.strengths || 'none provided'}
Career direction: ${input.careerDirection || 'none provided'}
Experience highlights (for context only, do not restate as a list): ${input.experienceHighlights || 'none provided'}

Write a natural, professional LinkedIn "About" section (150-2000 characters), first person,
grounded only in what's provided above. If nothing substantive was provided, return
"insufficient_information".

Respond as JSON: { "about": string }`;
}

export function buildExperienceAnalysisPrompt(input: {
  title: string;
  company: string;
  responsibilities: string;
  achievements: string;
  technologies: string[];
  existingSkills: string[];
}): string {
  return `${ANTI_HALLUCINATION_RULES}

Task: analyzeExperience

Job title: ${input.title}
Company: ${input.company}
Responsibilities (user-provided): ${input.responsibilities || 'none provided'}
Achievements (user-provided): ${input.achievements || 'none provided'}
Technologies/tools listed by user: ${input.technologies.join(', ') || 'none provided'}
User's existing skills elsewhere on profile: ${input.existingSkills.join(', ') || 'none provided'}

1. Rewrite the responsibilities/achievements into 2-5 concise, professional LinkedIn bullet
   points (join with "\\n", each starting with "• "). Preserve any metrics exactly.
2. Classify skills into four tiers:
   - demonstrated: directly and clearly supported by the text/technologies above
   - related: reasonably implied by the role but not explicitly stated
   - potential: plausible next skills for someone in this kind of role
   - considerLearning: skills that would strengthen this experience but are NOT claimed as
     something the user already has

Respond as JSON:
{ "description": string, "skills": { "demonstrated": string[], "related": string[], "potential": string[], "considerLearning": string[] } }`;
}

export function buildExperienceDescriptionPrompt(input: {
  title: string;
  company: string;
  responsibilities: string;
  achievements: string;
  technologies: string[];
}): string {
  return `${ANTI_HALLUCINATION_RULES}

Task: generateExperienceDescription

Job title: ${input.title}
Company: ${input.company}
Raw responsibilities: ${input.responsibilities || 'none provided'}
Raw achievements: ${input.achievements || 'none provided'}
Technologies: ${input.technologies.join(', ') || 'none provided'}

Convert the raw input into 2-6 polished, professional LinkedIn bullet points (join with
"\\n", each starting with "• "). Do not invent metrics. If raw input is empty, return
"insufficient_information".

Respond as JSON: { "description": string }`;
}

export function buildSkillRecommendationPrompt(input: {
  contextLabel: string;
  text: string;
  technologies: string[];
  existingSkills: string[];
}): string {
  return `${ANTI_HALLUCINATION_RULES}

Task: recommendSkills

Context: ${input.contextLabel}
Description: ${input.text || 'none provided'}
Technologies mentioned: ${input.technologies.join(', ') || 'none provided'}
User's existing skills: ${input.existingSkills.join(', ') || 'none provided'}

Classify relevant skills into four tiers exactly as described:
- demonstrated: directly supported by the description/technologies
- related: reasonably associated with this kind of work
- potential: plausible adjacent skills
- considerLearning: skills NOT claimed as existing, but that would strengthen this area

Respond as JSON:
{ "demonstrated": string[], "related": string[], "potential": string[], "considerLearning": string[] }`;
}

export function buildProjectAnalysisPrompt(input: {
  name: string;
  description: string;
  role: string;
  technologies: string[];
  achievements: string;
}): string {
  return `${ANTI_HALLUCINATION_RULES}

Task: analyzeProject / generateProjectDescription

Project name: ${input.name}
Raw description (may describe problem/solution): ${input.description || 'none provided'}
User's role: ${input.role || 'none provided'}
Technologies: ${input.technologies.join(', ') || 'none provided'}
Achievements/results (user-provided only): ${input.achievements || 'none provided'}

Produce a LinkedIn-ready project description that touches problem, solution, technology and
the user's contribution, using ONLY what's provided. Only mention a result/outcome if the
user supplied one. Also produce a one-sentence "key contribution" summary and a list of
relevant skills demonstrated by this project.

Respond as JSON:
{ "description": string, "keyContribution": string, "relevantSkills": string[] }`;
}

export function buildEducationAnalysisPrompt(input: {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  activities: string;
  description: string;
}): string {
  return `${ANTI_HALLUCINATION_RULES}

Task: analyzeEducation

Institution: ${input.institution}
Degree: ${input.degree || 'none provided'}
Field of study: ${input.fieldOfStudy || 'none provided'}
Activities/societies: ${input.activities || 'none provided'}
Additional description from user: ${input.description || 'none provided'}

Produce a clean, LinkedIn-ready education entry description using only the information
above. Do not fabricate honors, GPA, or achievements. Suggest related skills only where
reasonably supported by the field of study/activities provided.

Respond as JSON: { "description": string, "relatedSkills": string[] }`;
}

export function buildCertificationDescriptionPrompt(input: {
  name: string;
  organization: string;
  credentialId: string;
}): string {
  return `${ANTI_HALLUCINATION_RULES}

Task: generateCertificationDescription

Certification: ${input.name}
Issuing organization: ${input.organization}
Credential ID (must be preserved exactly if referenced, never invented or modified): ${input.credentialId || 'none provided'}

Write a one-to-two sentence LinkedIn-ready presentation of this certification suitable for
displaying alongside it. Do not invent scope, skills, or content of the certification beyond
its name and issuer.

Respond as JSON: { "presentation": string }`;
}
