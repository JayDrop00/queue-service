import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job as BullJob } from 'bullmq';
import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { PinoLogger } from 'nestjs-pino';

@Processor('transactions')
@Injectable()
export class TransactionsProcessor extends WorkerHost {
  constructor(
    @Inject('TRANSACTION_SERVICE') private txClient: ClientProxy,
    private readonly logger: PinoLogger,
  ) {
    super();
    this.logger.setContext(TransactionsProcessor.name);
  }

  async process(job: BullJob<any, any, string>) {
    this.logger.info({ jobId: job.id, data: job.data }, 'Processing job');

    return new Promise((resolve, reject) => {
      const pattern = job.data.type?.toLowerCase() || 'process_transaction';

      this.txClient.send(pattern, { userId: job.data.userId, amount: job.data.amount }).subscribe({
        next: (res) => {
          this.logger.info({ jobId: job.id, response: res }, 'Transaction executed');
          resolve({ status: 'EXECUTED', response: res });
        },
        error: (err) => {
          this.logger.error({ jobId: job.id, error: err }, 'Transaction failed');
          reject(err);
        },
      });
    });
  }
}