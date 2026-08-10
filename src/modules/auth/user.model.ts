import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';

const userSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: false },
    name: { type: String, required: true, trim: true },
    authProvider: { type: String, enum: ['local', 'linkedin'], default: 'local' },
    linkedinId: { type: String, required: false },
  },
  { timestamps: true, strict: true }
);

userSchema.index({ email: 1 }, { unique: true });

export type UserDocument = HydratedDocument<InferSchemaType<typeof userSchema>>;

export const UserModel = model('User', userSchema);
