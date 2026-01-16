import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { safeJson } from '@collecthub/shared';

// OrderStatus values: CREATED, PAID, PROCESSING, SHIPPED, DELIVERED, COMPLETED, CANCELLED, REFUNDED
const OrderStatus = {
  CREATED: 'CREATED',
  PAID: 'PAID',
  PROCESSING: 'PROCESSING',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
} as const;

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async createOrder(userId: string, createOrderDto: CreateOrderDto) {
    const { cartItemIds, shippingAddress } = createOrderDto;

    // 获取购物车商品
    const cartItems = await this.prisma.cartItem.findMany({
      where: {
        id: { in: cartItemIds },
        userId,
      },
      include: {
        listing: {
          include: {
            product: {
              include: {
                images: true,
              },
            },
            seller: {
              include: {
                profile: true,
              },
            },
          },
        },
      },
    });

    if (cartItems.length === 0) {
      throw new BadRequestException('购物车为空或商品不存在');
    }

    // 检查库存
    for (const item of cartItems) {
      if (item.listing.quantity < item.quantity) {
        throw new BadRequestException(`商品 ${item.listing.product.title} 库存不足`);
      }
    }

    // 计算价格
    const subtotal = cartItems.reduce((sum, item) => {
      return sum + item.listing.price * item.quantity;
    }, 0);

    const tax = subtotal * 0.1; // 10% 税
    const shipping = 15; // 固定运费
    const total = subtotal + tax + shipping;

    // 创建订单
    const order = await this.prisma.order.create({
      data: {
        userId,
        subtotal,
        tax,
        shipping,
        total,
        currency: 'USD',
        status: OrderStatus.CREATED as any,
        shippingAddress: JSON.stringify(shippingAddress || {}),
        items: {
          create: cartItems.map(item => ({
            listingId: item.listingId,
            listingSnapshot: JSON.stringify({
              id: item.listingId,
              title: item.listing.product.title,
              price: item.listing.price,
              imageUrl: item.listing.product.images[0]?.url || '',
              sellerUsername: item.listing.seller.username,
            }),
            quantity: item.quantity,
            price: item.listing.price,
          })),
        },
      },
      include: {
        items: true,
      },
    });

    return order;
  }

  async getOrders(userId: string, page = 1, limit = 20) {
    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where: { userId },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          items: true,
          payment: true,
        },
      }),
      this.prisma.order.count({ where: { userId } }),
    ]);

    return {
      orders,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getOrder(orderId: string, userId?: string) {
    const where: any = { id: orderId };
    if (userId) {
      where.userId = userId;
    }

    const order = await this.prisma.order.findFirst({
      where,
      include: {
        items: true,
        payment: true,
        user: {
          include: {
            profile: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('订单不存在');
    }

    return order;
  }

  async updateOrderStatus(orderId: string, status: string) {
    return this.prisma.order.update({
      where: { id: orderId },
      data: { status },
    });
  }

  async cancelOrder(orderId: string, userId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
    });

    if (!order) {
      throw new NotFoundException('订单不存在');
    }

    if (order.status === 'PAID') {
      throw new BadRequestException('已支付的订单无法取消，请联系客服');
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'CANCELLED' },
    });
  }
}
