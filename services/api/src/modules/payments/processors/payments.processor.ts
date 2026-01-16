import { Processor, Process, OnQueueActive, OnQueueCompleted, OnQueueFailed } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { PaymentsService } from '../payments.service';

@Processor('payments')
export class PaymentsProcessor {
  private readonly logger = new Logger(PaymentsProcessor.name);

  constructor(private paymentsService: PaymentsService) {}

  @Process('handle-webhook')
  async handleWebhook(job: Job) {
    this.logger.log(`处理 Webhook: ${job.data.eventType}`);

    switch (job.data.eventType) {
      case 'payment_intent.succeeded':
        await this.paymentsService.handleWebhook(job.data.event);
        break;
      case 'payment_intent.payment_failed':
        await this.paymentsService.handleWebhook(job.data.event);
        break;
      default:
        this.logger.log(`未处理的 webhook 事件: ${job.data.eventType}`);
    }
  }

  @OnQueueActive()
  onActive(job: Job) {
    this.logger.debug(`处理任务 ${job.id}, 类型: ${job.name}`);
  }

  @OnQueueCompleted()
  onCompleted(job: Job) {
    this.logger.debug(`任务 ${job.id} 完成`);
  }

  @OnQueueFailed()
  onFailed(job: Job, error: Error) {
    this.logger.error(`任务 ${job.id} 失败: ${error.message}`);
  }
}
