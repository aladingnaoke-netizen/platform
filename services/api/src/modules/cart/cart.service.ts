import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddToCartDto } from './dto/add-to-cart.dto';

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) {}

  async addToCart(userId: string, addToCartDto: AddToCartDto) {
    const { listingId, quantity } = addToCartDto;

    // 检查商品是否存在且可购买
    const listing = await this.prisma.listing.findUnique({
      where: { id: listingId },
    });

    if (!listing) {
      throw new NotFoundException('商品不存在');
    }

    if (listing.status !== 'ACTIVE') {
      throw new BadRequestException('商品不可购买');
    }

    if (listing.quantity < quantity) {
      throw new BadRequestException('库存不足');
    }

    // 检查购物车是否已有该商品
    const existingCartItem = await this.prisma.cartItem.findUnique({
      where: {
        userId_listingId: {
          userId,
          listingId,
        },
      },
    });

    if (existingCartItem) {
      // 更新数量
      return this.prisma.cartItem.update({
        where: { id: existingCartItem.id },
        data: {
          quantity: existingCartItem.quantity + quantity,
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
    }

    // 添加新商品
    return this.prisma.cartItem.create({
      data: {
        userId,
        listingId,
        quantity,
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
  }

  async getCart(userId: string) {
    const cartItems = await this.prisma.cartItem.findMany({
      where: { userId },
      include: {
        listing: {
          include: {
            product: {
              include: {
                images: {
                  orderBy: { order: 'asc' },
                },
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
      orderBy: { createdAt: 'desc' },
    });

    // 计算总价
    const total = cartItems.reduce((sum, item) => {
      return sum + item.listing.price * item.quantity;
    }, 0);

    return {
      items: cartItems,
      total,
      count: cartItems.length,
    };
  }

  async updateCartItem(userId: string, cartItemId: string, quantity: number) {
    const cartItem = await this.prisma.cartItem.findUnique({
      where: { id: cartItemId },
    });

    if (!cartItem) {
      throw new NotFoundException('购物车商品不存在');
    }

    if (cartItem.userId !== userId) {
      throw new BadRequestException('无权修改该购物车商品');
    }

    if (quantity <= 0) {
      return this.removeFromCart(userId, cartItemId);
    }

    // 检查库存
    const listing = await this.prisma.listing.findUnique({
      where: { id: cartItem.listingId },
    });

    if (listing && listing.quantity < quantity) {
      throw new BadRequestException('库存不足');
    }

    return this.prisma.cartItem.update({
      where: { id: cartItemId },
      data: { quantity },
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
  }

  async removeFromCart(userId: string, cartItemId: string) {
    const cartItem = await this.prisma.cartItem.findUnique({
      where: { id: cartItemId },
    });

    if (!cartItem) {
      throw new NotFoundException('购物车商品不存在');
    }

    if (cartItem.userId !== userId) {
      throw new BadRequestException('无权删除该购物车商品');
    }

    return this.prisma.cartItem.delete({
      where: { id: cartItemId },
    });
  }

  async clearCart(userId: string) {
    return this.prisma.cartItem.deleteMany({
      where: { userId },
    });
  }
}
