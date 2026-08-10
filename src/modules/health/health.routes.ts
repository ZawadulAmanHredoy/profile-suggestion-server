import { Router } from 'express';
import { isDatabaseHealthy } from '../../config/database';
import { isRedisHealthy } from '../../config/redis';
import { env } from '../../config/env';

export const healthRouter = Router();

/**
 * @openapi
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Liveness/readiness probe
 *     responses:
 *       200: { description: Service and its dependencies status }
 */
healthRouter.get('/health', (_req, res) => {
  const database = isDatabaseHealthy() ? 'up' : 'down';
  const redis = env.REDIS_URL ? (isRedisHealthy() ? 'up' : 'down') : 'not_configured';

  res.status(200).json({
    status: 'ok',
    dependencies: { database, redis },
    timestamp: new Date().toISOString(),
  });
});
