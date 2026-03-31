import 'dotenv/config';
import app from './app';
import { logger } from './utils/logger';
import prisma from './utils/prisma';

const PORT = Number(process.env.PORT) || 4000;

async function bootstrap() {
  try {
    await prisma.$connect();
    logger.info('Database connected');

    const server = app.listen(PORT, () => {
      logger.info(`VREF API running on port ${PORT}`, {
        env: process.env.NODE_ENV,
        port: PORT,
      });
    });

    const gracefulShutdown = async (signal: string) => {
      logger.info(`${signal} received — shutting down gracefully`);
      server.close(async () => {
        await prisma.$disconnect();
        logger.info('Server closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (err) {
    logger.error('Failed to start server', { error: err });
    process.exit(1);
  }
}

bootstrap();
