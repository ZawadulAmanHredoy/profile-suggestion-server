import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { ApiError } from '../../utils/ApiError';
import * as profileService from './profile.service';
import type { ProfileDocument } from './profile.model';

function requireUserId(req: Request): string {
  if (!req.user) throw ApiError.unauthorized();
  return req.user.sub;
}

function serialize(profile: ProfileDocument) {
  const completion = profileService.calculateCompletion(profile);
  return { profile, completion };
}

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.getOrCreateProfile(requireUserId(req));
  res.status(200).json({ success: true, data: serialize(profile) });
});

export const updateIntroduction = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.updateIntroduction(requireUserId(req), req.body);
  res.status(200).json({ success: true, data: serialize(profile) });
});

export const updateAbout = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.updateAboutInput(requireUserId(req), req.body);
  res.status(200).json({ success: true, data: serialize(profile) });
});

export const addExperience = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.addExperience(requireUserId(req), req.body);
  res.status(201).json({ success: true, data: serialize(profile) });
});

export const updateExperience = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.updateExperience(requireUserId(req), req.params.id as string, req.body);
  res.status(200).json({ success: true, data: serialize(profile) });
});

export const removeExperience = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.removeExperience(requireUserId(req), req.params.id as string);
  res.status(200).json({ success: true, data: serialize(profile) });
});

export const reorderExperiences = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.reorderExperiences(requireUserId(req), req.body.orderedIds);
  res.status(200).json({ success: true, data: serialize(profile) });
});

export const addEducation = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.addEducation(requireUserId(req), req.body);
  res.status(201).json({ success: true, data: serialize(profile) });
});

export const updateEducation = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.updateEducation(requireUserId(req), req.params.id as string, req.body);
  res.status(200).json({ success: true, data: serialize(profile) });
});

export const removeEducation = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.removeEducation(requireUserId(req), req.params.id as string);
  res.status(200).json({ success: true, data: serialize(profile) });
});

export const addProject = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.addProject(requireUserId(req), req.body);
  res.status(201).json({ success: true, data: serialize(profile) });
});

export const updateProject = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.updateProject(requireUserId(req), req.params.id as string, req.body);
  res.status(200).json({ success: true, data: serialize(profile) });
});

export const removeProject = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.removeProject(requireUserId(req), req.params.id as string);
  res.status(200).json({ success: true, data: serialize(profile) });
});

export const addCertification = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.addCertification(requireUserId(req), req.body);
  res.status(201).json({ success: true, data: serialize(profile) });
});

export const updateCertification = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.updateCertification(requireUserId(req), req.params.id as string, req.body);
  res.status(200).json({ success: true, data: serialize(profile) });
});

export const removeCertification = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.removeCertification(requireUserId(req), req.params.id as string);
  res.status(200).json({ success: true, data: serialize(profile) });
});

export const addSkill = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.addSkill(requireUserId(req), req.body);
  res.status(201).json({ success: true, data: serialize(profile) });
});

export const removeSkill = asyncHandler(async (req: Request, res: Response) => {
  const profile = await profileService.removeSkill(requireUserId(req), req.params.name as string);
  res.status(200).json({ success: true, data: serialize(profile) });
});

export const approveContent = asyncHandler(async (req: Request, res: Response) => {
  const { section, id, content } = req.body;
  const profile = await profileService.approveContent(requireUserId(req), section, content, id);
  res.status(200).json({ success: true, data: serialize(profile) });
});

export const updateChecklist = asyncHandler(async (req: Request, res: Response) => {
  const { section, completed } = req.body;
  const profile = await profileService.updateChecklist(requireUserId(req), section, completed);
  res.status(200).json({ success: true, data: serialize(profile) });
});
