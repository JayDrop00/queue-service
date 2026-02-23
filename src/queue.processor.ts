import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job as BullJob } from 'bullmq';
import { Injectable, Logger, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Processor('transactions') // matches queue name
@Injectable()
export class TransactionsProcessor extends WorkerHost {
  private readonly logger = new Logger(TransactionsProcessor.name);

  constructor(
    @Inject('TRANSACTION_SERVICE') private txClient: ClientProxy,
  ) {
    super(); // always call super() when extending WorkerHost
  }

  // This method automatically handles every job from the queue
  async process(job: BullJob<any, any, string>) {
    this.logger.log(`Processing job ${job.id}: ${JSON.stringify(job.data)}`);

    return new Promise((resolve, reject) => {
      const pattern = job.data.type?.toLowerCase() || 'process_transaction';

      this.txClient.send(pattern, {
        userId: job.data.userId,
        amount: job.data.amount,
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