import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';
import * as winston from 'winston';

async function bootstrap() {
  const logger = new Logger('Worker');

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  logger.log('🚀 LaunchDesk Worker started');
  logger.log('📝 Waiting for jobs...');

  // Keep the worker running
  process.on('SIGTERM', async () => {
    logger.log('Received SIGTERM, shutting down worker...');
    await app.close();
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    logger.log('Received SIGINT, shutting down worker...');
    await app.close();
    process.exit(0);
  });
}

bootstrap();