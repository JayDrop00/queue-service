import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { config } from 'dotenv';
import { Logger } from '@nestjs/common';
config(); // <-- must come first

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.TCP,
      options: { 
        host: process.env.HOST, 
        port: parseInt(process.env.PORT || '4000') }, // Queue service port
    },
  );
  await app.listen();
  Logger.log(`Queue Service is running on ${process.env.HOST}:${process.env.PORT}`);
}
bootstrap();
