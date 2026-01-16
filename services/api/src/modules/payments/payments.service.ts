import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentIntentDto } from './dto/create-payment-intent.dto';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService
  ) {
    this.stripe = new Stripe(this.configService.get('STRIPE_SECRET_KEY')!, {
      apiVersion: '2023-10-16',
    });
  }

  async createPaymentIntent(userId: string, createPaymentIntentDto: CreatePaymentIntentDto) {
    const { orderId } = createPaymentIntentDto;

    // 获取订单
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
    });

    if (!order) {
      throw new NotFoundException('订单不存在');
    }

    // 创建 Stripe Payment Intent
    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: Math.round(order.total * 100), // 转换为分
      currency: order.currency.toLowerCase(),
      metadata: {
        orderId: order.id,
        userId,
      },
    });

    // 更新订单
    await this.prisma.order.update({
      where: { id: orderId },
      data: { paymentProvider: 'stripe' },
    });

    return {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      amount: order.total,
      currency: order.currency,
    };
  }

  async handleWebhook(event: Stripe.Event) {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await this.handlePaymentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;
      case 'payment_intent.payment_failed':
        await this.handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;
      case 'payment_intent.canceled':
        await this.handlePaymentCanceled(event.data.object as Stripe.PaymentIntent);
        break;
      default:
        console.log(`未处理的 webhook 事件类型: ${event.type}`);
    }

    return { received: true };
  }

  private async handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent) {
    const { orderId } = paymentIntent.metadata;

    // 查找订单
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      console.error(`订单不存在: ${orderId}`);
      return;
    }

    // 更新支付状态
    const payment = await this.prisma.payment.upsert({
      where: { providerPaymentId: paymentIntent.id },
      update: {
        status: 'completed',
      },
      create: {
        orderId,
        provider: 'stripe',
        providerPaymentId: paymentIntent.id,
        amount: paymentIntent.amount / 100,
        currency: paymentIntent.currency.toUpperCase(),
        status: 'completed',
      },
    });

    // 更新订单状态
    await this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'PAID',
        paymentId: payment.id,
      },
    });

    // 减少库存
    const orderItems = await this.prisma.orderItem.findMany({
      where: { orderId },
    });

    for (const item of orderItems) {
      await this.prisma.listing.update({
        where: { id: item.listingId },
        data: {
          quantity: { decrement: item.quantity },
          soldCount: { increment: item.quantity },
        },
      });
    }

    // 清空购物车
    await this.prisma.cartItem.deleteMany({
      where: {
        listingId: { in: orderItems.map(item => item.listingId) },
        userId: order.userId,
      },
    });

    console.log(`订单 ${orderId} 支付成功`);
  }

  private async handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
    const { orderId } = paymentIntent.metadata;

    const payment = await this.prisma.payment.upsert({
      where: { providerPaymentId: paymentIntent.id },
      update: {
        status: 'failed',
        metadata: JSON.stringify({
          failureMessage: paymentIntent.last_payment_error?.message,
        }),
      },
      create: {
        orderId,
        provider: 'stripe',
        providerPaymentId: paymentIntent.id,
        amount: paymentIntent.amount / 100,
        currency: paymentIntent.currency.toUpperCase(),
        status: 'failed',
        metadata: JSON.stringify({
          failureMessage: paymentIntent.last_payment_error?.message,
        }),
      },
    });

    await this.prisma.order.update({
      where: { id: orderId },
      data: {
        paymentId: payment.id,
        status: 'CREATED', // 重置为创建状态
      },
    });

    console.log(`订单 ${orderId} 支付失败`);
  }

  private async handlePaymentCanceled(paymentIntent: Stripe.PaymentIntent) {
    const { orderId } = paymentIntent.metadata;

    const payment = await this.prisma.payment.upsert({
      where: { providerPaymentId: paymentIntent.id },
      update: {
        status: 'failed',
      },
      create: {
        orderId,
        provider: 'stripe',
        providerPaymentId: paymentIntent.id,
        amount: paymentIntent.amount / 100,
        currency: paymentIntent.currency.toUpperCase(),
        status: 'failed',
      },
    });

    await this.prisma.order.update({
      where: { id: orderId },
      data: {
        paymentId: payment.id,
        status: 'CANCELLED',
      },
    });

    console.log(`订单 ${orderId} 支付已取消`);
  }

  async verifyWebhookSignature(payload: Buffer, signature: string): Promise<Stripe.Event> {
    const webhookSecret = this.configService.get('STRIPE_WEBHOOK_SECRET');

    return this.stripe.webhooks.constructEvent(payload, signature, webhookSecret!);
  }

  async getPaymentHistory(userId: string) {
    return this.prisma.payment.findMany({
      where: {
        order: {
          userId,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        order: true,
        refunds: true,
      },
    });
  }
}
