import { randomBytes } from 'crypto';
import { env, isLinkedInConfigured } from '../../config/env';
import { ApiError } from '../../utils/ApiError';
import { logger } from '../../utils/logger';
import type { LinkedInImportResult, LinkedInUserInfo } from './linkedin.types';

const AUTHORIZATION_URL = 'https://www.linkedin.com/oauth/v2/authorization';
const TOKEN_URL = 'https://www.linkedin.com/oauth/v2/accessToken';
const USERINFO_URL = 'https://api.linkedin.com/v2/userinfo';

/**
 * Official LinkedIn "Sign in with LinkedIn using OpenID Connect" flow only.
 * No scraping, no unofficial endpoints, no session-cookie handling. Read-only
 * import of basic profile fields (name/email/picture) — there is no write path.
 */

export function assertLinkedInConfigured(): void {
  if (!isLinkedInConfigured) {
    throw new ApiError(
      'LINKEDIN_NOT_CONFIGURED',
      'LinkedIn import is not configured on this server. You can still build your profile manually.'
    );
  }
}

export function buildAuthorizationUrl(): { url: string; state: string } {
  assertLinkedInConfigured();
  const state = randomBytes(16).toString('hex');

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: env.LINKEDIN_CLIENT_ID as string,
    redirect_uri: env.LINKEDIN_REDIRECT_URI as string,
    state,
    scope: 'openid profile email',
  });

  return { url: `${AUTHORIZATION_URL}?${params.toString()}`, state };
}

async function exchangeCodeForToken(code: string): Promise<string> {
  const params = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: env.LINKEDIN_REDIRECT_URI as string,
    client_id: env.LINKEDIN_CLIENT_ID as string,
    client_secret: env.LINKEDIN_CLIENT_SECRET as string,
  });

  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!response.ok) {
    logger.error({ status: response.status }, 'LinkedIn token exchange failed');
    throw new ApiError('LINKEDIN_IMPORT_FAILED', 'Unable to complete LinkedIn sign-in.');
  }

  const data = (await response.json()) as { access_token: string };
  return data.access_token;
}

async function fetchUserInfo(accessToken: string): Promise<LinkedInUserInfo> {
  const response = await fetch(USERINFO_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    logger.error({ status: response.status }, 'LinkedIn userinfo request failed');
    throw new ApiError('LINKEDIN_IMPORT_FAILED', 'Unable to import LinkedIn profile information.');
  }

  return (await response.json()) as LinkedInUserInfo;
}

export async function importBasicProfile(code: string): Promise<LinkedInImportResult> {
  assertLinkedInConfigured();
  const accessToken = await exchangeCodeForToken(code);
  const info = await fetchUserInfo(accessToken);

  return {
    firstName: info.given_name ?? info.name?.split(' ')[0] ?? '',
    lastName: info.family_name ?? info.name?.split(' ').slice(1).join(' ') ?? '',
    email: info.email ?? null,
    pictureUrl: info.picture ?? null,
  };
}
