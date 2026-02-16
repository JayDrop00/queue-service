import { Module } from '@nestjs/common';
import { QueueTcpController } from './app.controller';
import { QueueService } from './app.service';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'TRANSACTION_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.TRANSACTION_SERVICE_HOST, // Transaction Service host
          port: parseInt(process.env.TRANSACTION_SERVICE_PORT || '3002'),        // Transaction Service port (from your current setup)
        },
      },
    ]),
  ],
  controllers: [QueueTcpController],
  providers: [QueueService],
})
export class AppModule {}
