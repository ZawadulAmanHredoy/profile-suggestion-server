import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth';
import * as linkedinController from './linkedin.controller';

export const linkedinRouter = Router();

/**
 * @openapi
 * /api/linkedin/status:
 *   get:
 *     tags: [LinkedIn]
 *     summary: Whether official LinkedIn OAuth import is configured on this server
 *     responses:
 *       200: { description: Configuration status }
 */
linkedinRouter.get('/status', linkedinController.getStatus);

/**
 * @openapi
 * /api/linkedin/auth:
 *   get:
 *     tags: [LinkedIn]
 *     summary: Get the official LinkedIn OpenID Connect authorization URL (optional import only)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Authorization URL }
 *       501: { description: LinkedIn import not configured }
 */
linkedinRouter.get('/auth', requireAuth, linkedinController.startAuth);

/**
 * @openapi
 * /api/linkedin/callback:
 *   get:
 *     tags: [LinkedIn]
 *     summary: OAuth callback — exchanges the code and imports basic profile info only
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: code
 *         schema: { type: string }
 *       - in: query
 *         name: state
 *         schema: { type: string }
 *     responses:
 *       200: { description: Imported basic profile fields }
 */
linkedinRouter.get('/callback', requireAuth, linkedinController.handleCallback);
