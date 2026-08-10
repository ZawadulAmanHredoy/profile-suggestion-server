import { Schema, model, Types, type InferSchemaType, type HydratedDocument } from 'mongoose';

const introductionSchema = new Schema(
  {
    firstName: { type: String, trim: true, default: '' },
    lastName: { type: String, trim: true, default: '' },
    headline: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const aboutSchema = new Schema(
  {
    userInput: {
      summary: { type: String, default: '' },
      careerGoals: { type: String, default: '' },
      areasOfInterest: { type: String, default: '' },
      strengths: { type: String, default: '' },
      careerDirection: { type: String, default: '' },
    },
    aiGenerated: { type: String, default: null },
    approved: { type: String, default: null },
  },
  { _id: false }
);

const experienceSchema = new Schema(
  {
    company: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    employmentType: { type: String, default: '' },
    location: { type: String, default: '' },
    startDate: { type: String, required: true },
    endDate: { type: String, default: null },
    current: { type: Boolean, default: false },
    responsibilities: { type: String, default: '' },
    achievements: { type: String, default: '' },
    technologies: { type: [String], default: [] },
    order: { type: Number, default: 0 },
    aiGenerated: {
      description: { type: String, default: null },
      demonstratedSkills: { type: [String], default: [] },
      relatedSkills: { type: [String], default: [] },
      considerLearning: { type: [String], default: [] },
    },
    approvedDescription: { type: String, default: null },
  },
  { timestamps: true }
);

const educationSchema = new Schema(
  {
    institution: { type: String, required: true, trim: true },
    degree: { type: String, default: '' },
    fieldOfStudy: { type: String, default: '' },
    startDate: { type: String, default: '' },
    endDate: { type: String, default: '' },
    grade: { type: String, default: '' },
    activities: { type: String, default: '' },
    description: { type: String, default: '' },
    order: { type: Number, default: 0 },
    aiGenerated: {
      description: { type: String, default: null },
      relatedSkills: { type: [String], default: [] },
    },
    approvedDescription: { type: String, default: null },
  },
  { timestamps: true }
);

const skillSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'Programming Languages',
        'Frameworks',
        'Databases',
        'Cloud',
        'DevOps',
        'Tools',
        'Soft Skills',
        'Other',
      ],
      default: 'Other',
    },
    source: { type: String, enum: ['user', 'ai'], default: 'user' },
  },
  { _id: false }
);

const projectSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    role: { type: String, default: '' },
    technologies: { type: [String], default: [] },
    projectUrl: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    startDate: { type: String, default: '' },
    endDate: { type: String, default: '' },
    achievements: { type: String, default: '' },
    order: { type: Number, default: 0 },
    aiGenerated: {
      description: { type: String, default: null },
      relevantSkills: { type: [String], default: [] },
    },
    approvedDescription: { type: String, default: null },
  },
  { timestamps: true }
);

const certificationSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    organization: { type: String, required: true, trim: true },
    issueDate: { type: String, default: '' },
    expirationDate: { type: String, default: '' },
    credentialId: { type: String, default: '' },
    credentialUrl: { type: String, default: '' },
    order: { type: Number, default: 0 },
    aiGenerated: {
      presentation: { type: String, default: null },
    },
  },
  { timestamps: true }
);

const skillAnalysisSchema = new Schema(
  {
    demonstrated: { type: [String], default: [] },
    related: { type: [String], default: [] },
    potential: { type: [String], default: [] },
    considerLearning: { type: [String], default: [] },
  },
  { _id: false }
);

const aiSuggestionsSchema = new Schema(
  {
    headlineOptions: { type: [String], default: [] },
    about: { type: String, default: null },
    skillAnalysis: { type: skillAnalysisSchema, default: null },
    generatedAt: { type: Date, default: null },
    model: { type: String, default: null },
  },
  { _id: false }
);

const approvedContentSchema = new Schema(
  {
    headline: { type: String, default: null },
    about: { type: String, default: null },
  },
  { _id: false }
);

const linkedinUpdateChecklistSchema = new Schema(
  {
    headline: { type: Boolean, default: false },
    about: { type: Boolean, default: false },
    experience: { type: Boolean, default: false },
    education: { type: Boolean, default: false },
    skills: { type: Boolean, default: false },
    projects: { type: Boolean, default: false },
    certifications: { type: Boolean, default: false },
  },
  { _id: false }
);

const profileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    introduction: { type: introductionSchema, default: () => ({}) },
    about: { type: aboutSchema, default: () => ({}) },
    experiences: { type: [experienceSchema], default: [] },
    education: { type: [educationSchema], default: [] },
    skills: { type: [skillSchema], default: [] },
    projects: { type: [projectSchema], default: [] },
    certifications: { type: [certificationSchema], default: [] },
    aiSuggestions: { type: aiSuggestionsSchema, default: () => ({}) },
    approvedContent: { type: approvedContentSchema, default: () => ({}) },
    linkedinUpdateChecklist: { type: linkedinUpdateChecklistSchema, default: () => ({}) },
  },
  { timestamps: true, strict: true }
);

export type ProfileDocument = HydratedDocument<InferSchemaType<typeof profileSchema>>;
export { Types as MongooseTypes };

export const ProfileModel = model('Profile', profileSchema);
