import { Injectable, Logger, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);

  constructor(
    @Inject('TRANSACTION_SERVICE') private txClient: ClientProxy,
  ) {}

  // Removed OnModuleInit since no RabbitMQ connection

  // Simulate queue by just forwarding immediately
  async enqueue(data: any) {
    this.logger.log(`Enqueuing transaction: ${JSON.stringify(data)}`);

    const pattern = data.type?.toLowerCase() || 'process_transaction';

    this.logger.log(`Sending to Transaction Service with pattern "${pattern}"`);

    return new Promise((resolve, reject) => {
      this.txClient.send(pattern, {
        userId: data.userId,
        amount: data.amount,
      }).subscribe({
        next: (res) => {
          this.logger.log(`Transaction executed: ${JSON.stringify(res)}`);
          resolve({ status: 'EXECUTED', response: res });
        },
        error: (err) => {
          this.logger.error('Transaction failed', err);
          reject(err);
        },
      });
    });
  }
}
