import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { QueueService } from './app.service';

@Controller()
export class QueueTcpController {
  private readonly logger = new Logger(QueueTcpController.name);

  constructor(private readonly queueService: QueueService) {}

  @MessagePattern('process_transaction')
  async handleProcessTransaction(@Payload() data: any) {
    this.logger.log(
      `TCP received process_transaction: ${JSON.stringify(data)}`,
    );

    return this.queueService.enqueue(data);
  }

  @MessagePattern('deposit')
  async handleDeposit(@Payload() data: any) {
    this.logger.log(`TCP received deposit: ${JSON.stringify(data)}`);

    return this.queueService.enqueue({
      type: 'DEPOSIT',
      ...data,
    });
  }

  @MessagePattern('withdraw')
  async handleWithdraw(@Payload() data: any) {
    this.logger.log(`TCP received withdraw: ${JSON.stringify(data)}`);

    return this.queueService.enqueue({
      type: 'WITHDRAW',
      ...data,
    });
  }
}
