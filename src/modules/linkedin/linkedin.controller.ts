import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { ApiError } from '../../utils/ApiError';
import { env } from '../../config/env';
import * as linkedinService from './linkedin.service';

const STATE_COOKIE = 'li_oauth_state';

export const startAuth = asyncHandler(async (_req: Request, res: Response) => {
  const { url, state } = linkedinService.buildAuthorizationUrl();
  res.cookie(STATE_COOKIE, state, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 10 * 60 * 1000,
  });
  res.status(200).json({ success: true, data: { authorizationUrl: url } });
});

export const handleCallback = asyncHandler(async (req: Request, res: Response) => {
  const { code, state } = req.query as { code?: string; state?: string };
  const expectedState = req.cookies?.[STATE_COOKIE];

  if (!code) {
    throw ApiError.validation('Missing authorization code from LinkedIn');
  }
  if (!state || !expectedState || state !== expectedState) {
    throw ApiError.validation('Invalid or expired LinkedIn OAuth state');
  }

  res.clearCookie(STATE_COOKIE);
  const imported = await linkedinService.importBasicProfile(code);
  res.status(200).json({ success: true, data: { imported } });
});

export const getStatus = asyncHandler(async (_req: Request, res: Response) => {
  let configured = true;
  try {
    linkedinService.assertLinkedInConfigured();
  } catch {
    configured = false;
  }
  res.status(200).json({ success: true, data: { configured } });
});
