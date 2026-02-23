import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Queue } from 'bullmq';

@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);

  constructor(
    @InjectQueue('transactions') private transactionsQueue: Queue,
  ) {}

  async enqueue(data: any) {
    this.logger.log(`Enqueuing transaction: ${JSON.stringify(data)}`);

    const job = await this.transactionsQueue.add(
      'transaction_job', // Job name
      data,              // Job data
      { attempts: 5, backoff: 20000 }, // Retry options
    );

    this.logger.log(`Job added with ID: ${job.id}`);
    return { status: 'ENQUEUED', jobId: job.id };
  }
}

