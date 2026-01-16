import { Controller, Post, Body, RawBody, Headers, UseGuards, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetCurrentUser } from '../auth/decorators/get-current-user.decorator';
import { CreatePaymentIntentDto } from './dto/create-payment-intent.dto';

@ApiTags('payments')
@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post('create-intent')
  @ApiOperation({ summary: '创建支付意图' })
  async createPaymentIntent(
    @GetCurrentUser() user: any,
    @Body() createPaymentIntentDto: CreatePaymentIntentDto
  ) {
    return this.paymentsService.createPaymentIntent(user.id, createPaymentIntentDto);
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Stripe Webhook' })
  async handleWebhook(@RawBody() payload: Buffer, @Headers('stripe-signature') signature: string) {
    const event = await this.paymentsService.verifyWebhookSignature(payload, signature);
    return this.paymentsService.handleWebhook(event);
  }

  @Get('history')
  @ApiOperation({ summary: '获取支付历史' })
  async getPaymentHistory(@GetCurrentUser() user: any) {
    return this.paymentsService.getPaymentHistory(user.id);
  }
}
