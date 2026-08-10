import { createHash } from 'crypto';
import { getRedisClient } from '../../config/redis';
import { logger } from '../../utils/logger';

const CACHE_TTL_SECONDS = 60 * 60 * 6; // 6 hours

export function buildCacheKey(userId: string, operation: string, payload: unknown): string {
  const hash = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  return `ai:${operation}:${userId}:${hash}`;
}

export async function getCached<T>(key: string): Promise<T | null> {
  const client = getRedisClient();
  if (!client) return null;
  try {
    const raw = await client.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch (err) {
    logger.warn({ err }, 'AI cache read failed — proceeding without cache');
    return null;
  }
}

export async function setCached(key: string, value: unknown): Promise<void> {
  const client = getRedisClient();
  if (!client) return;
  try {
    await client.set(key, JSON.stringify(value), 'EX', CACHE_TTL_SECONDS);
  } catch (err) {
    logger.warn({ err }, 'AI cache write failed — continuing without cache');
  }
}
