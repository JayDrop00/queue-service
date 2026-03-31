import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from 'nestjs-pino';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
  // Ensure centralized logs folder exists
  const logsPath = path.join(__dirname, '..', '..', 'logs');
  if (!fs.existsSync(logsPath)) fs.mkdirSync(logsPath, { recursive: true });

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.TCP,
    options: {
      host: process.env.HOST || '127.0.0.1',
      port: parseInt(process.env.PORT || '4000', 10),
    },
  });

  const logger = app.get(Logger); // Nest-compatible
  app.useLogger(logger);

  await app.listen();
  logger.log(`Queue Service is running on ${process.env.HOST || '127.0.0.1'}:${process.env.PORT || '4000'}`);
}

bootstrap();