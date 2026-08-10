import { createApp } from './app';
import { env } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/database';
import { disconnectRedis, getRedisClient } from './config/redis';
import { logger } from './utils/logger';

async function main(): Promise<void> {
  await connectDatabase();
  getRedisClient(); // initializes the optional Redis connection eagerly, non-fatal if unavailable

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(`Server listening on port ${env.PORT} (${env.NODE_ENV})`);
    if (env.SWAGGER_ENABLED && env.NODE_ENV !== 'production') {
      logger.info(`Swagger docs available at http://localhost:${env.PORT}/docs`);
    }
  });

  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`${signal} received, shutting down gracefully`);
    server.close(async () => {
      await disconnectDatabase();
      await disconnectRedis();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

main().catch((err) => {
  logger.error({ err }, 'Failed to start server');
  process.exit(1);
});
