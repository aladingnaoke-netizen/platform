import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  // ==================== 仪表板统计 ====================
  async getDashboardStats() {
    const [
      totalUsers,
      totalListings,
      activeListings,
      totalOrders,
      pendingApprovals,
      todayOrders,
      todayRevenue,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.listing.count(),
      this.prisma.listing.count({ where: { status: 'ACTIVE' } }),
      this.prisma.order.count(),
      this.prisma.listing.count({ where: { status: 'PENDING_APPROVAL' } }),
      this.prisma.order.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
      this.prisma.payment.aggregate({
        where: {
          status: 'completed',
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
        _sum: {
          amount: true,
        },
      }),
    ]);

    return {
      totalUsers,
      totalListings,
      activeListings,
      totalOrders,
      pendingApprovals,
      todayOrders,
      todayRevenue: todayRevenue._sum.amount || 0,
    };
  }

  // ==================== 用户管理 ====================
  async getUsers(page = 1, limit = 20, role?: string, keyword?: string) {
    const where: any = {};
    if (role) {
      where.role = role;
    }
    if (keyword) {
      where.OR = [
        { email: { contains: keyword, mode: 'insensitive' } },
        { username: { contains: keyword, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          profile: true,
          _count: {
            select: {
              listings: true,
              orders: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async banUser(userId: string, reason: string) {
    return this.prisma.profile.update({
      where: { userId },
      data: {
        banned: true,
        banReason: reason,
      },
    });
  }

  async unbanUser(userId: string) {
    return this.prisma.profile.update({
      where: { userId },
      data: {
        banned: false,
        banReason: null,
      },
    });
  }

  // ==================== 商品审核 ====================
  async getPendingListings(page = 1, limit = 20) {
    const where = { status: 'PENDING_APPROVAL' as const };

    const [listings, total] = await Promise.all([
      this.prisma.listing.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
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
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.listing.count({ where }),
    ]);

    return {
      listings,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ==================== 订单管理 ====================
  async getAllOrders(page = 1, limit = 20, status?: string) {
    const where: any = {};
    if (status) {
      where.status = status;
    }

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: {
            include: {
              profile: true,
            },
          },
          items: true,
          payment: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      orders,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ==================== 操作日志 ====================
  async getAuditLogs(page = 1, limit = 50, action?: string) {
    const where: any = {};
    if (action) {
      where.action = action;
    }

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: {
            include: {
              profile: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ==================== 报表导出 ====================
  async exportOrders(startDate?: Date, endDate?: Date) {
    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const orders = await this.prisma.order.findMany({
      where,
      include: {
        user: true,
        items: true,
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return orders;
  }

  async exportRevenue(startDate?: Date, endDate?: Date) {
    const where: any = {
      status: 'completed',
    };
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const payments = await this.prisma.payment.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    const totalRevenue = payments.reduce((sum, payment) => sum + payment.amount, 0);

    return {
      payments,
      totalRevenue,
      count: payments.length,
    };
  }
}
