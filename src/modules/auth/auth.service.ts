import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env';
import { ApiError } from '../../utils/ApiError';
import { UserModel, type UserDocument } from './user.model';
import type { AuthTokenResponse, AuthUserResponse } from './auth.types';
import type { LoginInput, RegisterInput } from './auth.schema';

const SALT_ROUNDS = 12;

function toUserResponse(user: UserDocument): AuthUserResponse {
  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name,
    authProvider: user.authProvider as 'local' | 'linkedin',
  };
}

function signToken(user: UserDocument): string {
  const payload = { sub: user._id.toString(), email: user.email };
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });
}

export async function registerUser(input: RegisterInput): Promise<AuthTokenResponse> {
  const existing = await UserModel.findOne({ email: input.email });
  if (existing) {
    throw new ApiError('CONFLICT', 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const user = await UserModel.create({
    email: input.email,
    name: input.name,
    passwordHash,
    authProvider: 'local',
  });

  return { user: toUserResponse(user), token: signToken(user) };
}

export async function loginUser(input: LoginInput): Promise<AuthTokenResponse> {
  const user = await UserModel.findOne({ email: input.email });
  if (!user || !user.passwordHash) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const isValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isValid) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  return { user: toUserResponse(user), token: signToken(user) };
}

export async function getUserById(userId: string): Promise<AuthUserResponse> {
  const user = await UserModel.findById(userId);
  if (!user) throw ApiError.notFound('User not found');
  return toUserResponse(user);
}
