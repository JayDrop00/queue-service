import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { QueueService } from './app.service';
import { PinoLogger } from 'nestjs-pino';

@Controller()
export class QueueTcpController {
  constructor(
    private readonly queueService: QueueService,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(QueueTcpController.name);
  }

  @MessagePattern('process_transaction')
  async handleProcessTransaction(@Payload() data: any) {
    this.logger.info({ data }, 'TCP received process_transaction');
    return this.queueService.enqueue(data);
  }

  @MessagePattern('deposit')
  async handleDeposit(@Payload() data: any) {
    this.logger.info({ data }, 'TCP received deposit');
    return this.queueService.enqueue({ type: 'DEPOSIT', ...data });
  }

  @MessagePattern('withdraw')
  async handleWithdraw(@Payload() data: any) {
    this.logger.info({ data }, 'TCP received withdraw');
    return this.queueService.enqueue({ type: 'WITHDRAW', ...data });
  }
}