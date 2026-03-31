import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class QueueService {
  constructor(
    @InjectQueue('transactions') private transactionsQueue: Queue,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(QueueService.name);
  }

  async enqueue(data: any) {
    this.logger.info({ data }, 'Enqueuing transaction');

    const job = await this.transactionsQueue.add(
      'transaction_job', 
      data,              
      { attempts: 5, backoff: 20000 }
    );

    this.logger.info({ jobId: job.id }, 'Job added to queue');
    return { status: 'ENQUEUED', jobId: job.id };
  }
}