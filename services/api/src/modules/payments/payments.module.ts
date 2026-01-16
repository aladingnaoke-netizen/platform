import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { BullModule } from '@nestjs/bull';
import { PaymentsProcessor } from './processors/payments.processor';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'payments',
    }),
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService, PaymentsProcessor],
  exports: [PaymentsService],
})
export class PaymentsModule {}
