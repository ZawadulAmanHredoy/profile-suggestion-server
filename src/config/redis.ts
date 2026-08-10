import Redis from 'ioredis';
import { env } from './env';
import { logger } from '../utils/logger';

let client: Redis | null = null;
let hasWarned = false;

/**
 * Redis is an optimization (AI response cache + rate-limit store), not a hard
 * dependency. If it is unreachable, callers must fall back gracefully instead
 * of failing the request.
 */
export function getRedisClient(): Redis | null {
  if (!env.REDIS_URL) return null;

  if (!client) {
    client = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: 1,
      retryStrategy: (times) => (times > 3 ? null : Math.min(times * 200, 1000)),
      lazyConnect: false,
    });

    client.on('error', (err) => {
      if (!hasWarned) {
        logger.warn({ err }, 'Redis unavailable — continuing without cache/rate-limit store');
        hasWarned = true;
      }
    });

    client.on('connect', () => {
      hasWarned = false;
      logger.info('Redis connected');
    });
  }

  return client;
}

export function isRedisHealthy(): boolean {
  return client?.status === 'ready';
}

export async function disconnectRedis(): Promise<void> {
  if (client) {
    await client.quit().catch(() => undefined);
    client = null;
  }
}
