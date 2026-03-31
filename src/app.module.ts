import { Module } from '@nestjs/common';
import { QueueTcpController} from './app.controller';
import { QueueService } from './app.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { BullModule } from '@nestjs/bullmq';
import { TransactionsProcessor } from './queue.processor';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule, PinoLogger } from 'nestjs-pino';
import * as path from 'path';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    BullModule.forRoot({
      connection: { host: 'localhost', port: 6379 },
    }),
    BullModule.registerQueue({ name: 'transactions' }),

    ClientsModule.register([
      {
        name: 'TRANSACTION_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.TRANSACTION_SERVICE_HOST,
          port: parseInt(process.env.TRANSACTION_SERVICE_PORT || '3002'),
        },
      },
    ]),

    // Pino Logger
    LoggerModule.forRoot({
      pinoHttp: {
        level: 'info',
        transport: {
          targets: [
            {
              target: 'pino-pretty', // Console output
              options: { colorize: true },
            },
            {
              target: 'pino/file', // Centralized log file
              options: {
                destination: path.join(__dirname, '..', '..', 'logs', 'queue-service.log'),
                mkdir: true,
              },
            },
          ],
        },
      },
    }),
  ],
  controllers: [QueueTcpController],
  providers: [QueueService, TransactionsProcessor, PinoLogger],
})
export class AppModule {}