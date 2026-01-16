import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSavedSearchDto } from './dto/create-saved-search.dto';
import { UpdateSavedSearchDto } from './dto/update-saved-search.dto';

@Injectable()
export class SavedSearchesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createSavedSearchDto: CreateSavedSearchDto) {
    return this.prisma.savedSearch.create({
      data: {
        userId,
        name: createSavedSearchDto.name,
        filters: JSON.stringify(createSavedSearchDto.filters),
        enabled: createSavedSearchDto.enabled ?? true,
      },
    });
  }

  async findAll(userId: string, page = 1, limit = 20) {
    const [savedSearches, total] = await Promise.all([
      this.prisma.savedSearch.findMany({
        where: { userId },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.savedSearch.count({ where: { userId } }),
    ]);

    return {
      savedSearches,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string, userId: string) {
    const savedSearch = await this.prisma.savedSearch.findFirst({
      where: { id, userId },
    });

    if (!savedSearch) {
      throw new Error('保存搜索不存在');
    }

    return savedSearch;
  }

  async update(id: string, userId: string, updateSavedSearchDto: UpdateSavedSearchDto) {
    const updateData: any = {
      name: updateSavedSearchDto.name,
      enabled: updateSavedSearchDto.enabled,
    };

    if (updateSavedSearchDto.filters) {
      updateData.filters = JSON.stringify(updateSavedSearchDto.filters);
    }

    return this.prisma.savedSearch.updateMany({
      where: { id, userId },
      data: updateData,
    });
  }

  async remove(id: string, userId: string) {
    return this.prisma.savedSearch.deleteMany({
      where: { id, userId },
    });
  }

  async toggleEnabled(id: string, userId: string) {
    const savedSearch = await this.findOne(id, userId);
    return this.prisma.savedSearch.update({
      where: { id },
      data: { enabled: !savedSearch.enabled },
    });
  }

  async checkAndNotifyMatches(savedSearchId: string) {
    const savedSearch = await this.prisma.savedSearch.findUnique({
      where: { id: savedSearchId },
    });

    if (!savedSearch || !savedSearch.enabled) {
      return;
    }

    const filters = JSON.parse(savedSearch.filters);

    // 构建查询条件
    const where: any = { status: 'ACTIVE' };

    if (filters.category) {
      where.product = { category: filters.category };
    }

    if (filters.minPrice || filters.maxPrice) {
      where.AND = [];
      if (filters.minPrice) {
        where.AND.push({ price: { gte: filters.minPrice } });
      }
      if (filters.maxPrice) {
        where.AND.push({ price: { lte: filters.maxPrice } });
      }
    }

    // 查找匹配的商品
    const newListings = await this.prisma.listing.findMany({
      where,
      include: {
        product: true,
      },
      take: 10,
    });

    // 创建通知
    if (newListings.length > 0) {
      await this.prisma.notification.create({
        data: {
          userId: savedSearch.userId,
          type: 'SAVED_SEARCH_MATCH',
          title: `找到 ${newListings.length} 个新商品`,
          message: `您的搜索 "${savedSearch.name}" 有新的匹配商品`,
          data: JSON.stringify({ savedSearchId, count: newListings.length }),
          read: false,
        },
      });
    }

    return { count: newListings.length };
  }
}
