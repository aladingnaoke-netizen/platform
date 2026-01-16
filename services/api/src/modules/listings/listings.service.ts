import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';
import { SearchListingsDto } from './dto/search-listings.dto';

// ListingStatus values: DRAFT, PENDING_APPROVAL, ACTIVE, SOLD, CANCELLED, REJECTED
const ListingStatus = {
  DRAFT: 'DRAFT',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  ACTIVE: 'ACTIVE',
  SOLD: 'SOLD',
  CANCELLED: 'CANCELLED',
  REJECTED: 'REJECTED',
} as const;

@Injectable()
export class ListingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createListingDto: CreateListingDto) {
    // 检查商品是否存在
    const product = await this.prisma.product.findUnique({
      where: { id: createListingDto.productId },
    });

    if (!product) {
      throw new NotFoundException('商品不存在');
    }

    // 创建上架（默认为待审核状态）
    return this.prisma.listing.create({
      data: {
        ...createListingDto,
        sellerId: userId,
        status: ListingStatus.PENDING_APPROVAL,
      },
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
    });
  }

  async search(searchListingsDto: SearchListingsDto) {
    const {
      page = 1,
      limit = 20,
      sort = 'NEWEST',
      category,
      minPrice,
      maxPrice,
      gradingCompany,
      minGrade,
      maxGrade,
      player,
      team,
      keyword,
    } = searchListingsDto;

    const skip = (page - 1) * limit;
    const take = limit;

    // 构建查询条件
    const where: any = {
      status: ListingStatus.ACTIVE,
    };

    if (category) {
      where.product = { ...where.product, category };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) where.price.gte = minPrice;
      if (maxPrice !== undefined) where.price.lte = maxPrice;
    }

    if (gradingCompany) {
      where.product = { ...where.product, gradingCompany };
    }

    if (minGrade !== undefined || maxGrade !== undefined) {
      where.product = { ...where.product, grade: {} };
      if (minGrade !== undefined) where.product.grade.gte = minGrade;
      if (maxGrade !== undefined) where.product.grade.lte = maxGrade;
    }

    if (player) {
      where.product = { ...where.product, player: { contains: player, mode: 'insensitive' } };
    }

    if (team) {
      where.product = { ...where.product, team: { contains: team, mode: 'insensitive' } };
    }

    if (keyword) {
      where.OR = [
        { product: { title: { contains: keyword, mode: 'insensitive' } } },
        { product: { description: { contains: keyword, mode: 'insensitive' } } },
      ];
    }

    // 排序
    let orderBy: any = {};
    switch (sort) {
      case 'PRICE_LOW':
        orderBy = { price: 'asc' };
        break;
      case 'PRICE_HIGH':
        orderBy = { price: 'desc' };
        break;
      case 'POPULARITY':
        orderBy = [{ views: 'desc' }, { soldCount: 'desc' }];
        break;
      case 'NEWEST':
      default:
        orderBy = { createdAt: 'desc' };
        break;
    }

    const [listings, total] = await Promise.all([
      this.prisma.listing.findMany({
        skip,
        take,
        where,
        orderBy,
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

  async findOne(id: string) {
    const listing = await this.prisma.listing.findUnique({
      where: { id },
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
    });

    if (!listing) {
      throw new NotFoundException('商品不存在');
    }

    // 增加浏览次数
    await this.prisma.listing.update({
      where: { id },
      data: { views: { increment: 1 } },
    });

    return listing;
  }

  async update(id: string, userId: string, updateListingDto: UpdateListingDto) {
    // 检查是否是卖家
    const listing = await this.prisma.listing.findUnique({
      where: { id },
    });

    if (!listing) {
      throw new NotFoundException('商品不存在');
    }

    if (listing.sellerId !== userId) {
      throw new BadRequestException('只能修改自己的商品');
    }

    return this.prisma.listing.update({
      where: { id },
      data: updateListingDto,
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
    });
  }

  async remove(id: string, userId: string) {
    const listing = await this.prisma.listing.findUnique({
      where: { id },
    });

    if (!listing) {
      throw new NotFoundException('商品不存在');
    }

    if (listing.sellerId !== userId) {
      throw new BadRequestException('只能删除自己的商品');
    }

    return this.prisma.listing.delete({
      where: { id },
    });
  }

  async approveListing(id: string) {
    return this.prisma.listing.update({
      where: { id },
      data: { status: ListingStatus.ACTIVE },
    });
  }

  async rejectListing(id: string) {
    return this.prisma.listing.update({
      where: { id },
      data: { status: ListingStatus.REJECTED },
    });
  }
}
