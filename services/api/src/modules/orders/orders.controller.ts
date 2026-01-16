import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetCurrentUser } from '../auth/decorators/get-current-user.decorator';
import { CreateOrderDto } from './dto/create-order.dto';

@ApiTags('orders')
@Controller('orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: '创建订单' })
  async createOrder(@GetCurrentUser() user: any, @Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.createOrder(user.id, createOrderDto);
  }

  @Get()
  @ApiOperation({ summary: '获取订单列表' })
  async getOrders(
    @GetCurrentUser() user: any,
    @Query('page') page?: string,
    @Query('limit') limit?: string
  ) {
    return this.ordersService.getOrders(
      user.id,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20
    );
  }

  @Get(':id')
  @ApiOperation({ summary: '获取订单详情' })
  async getOrder(@Param('id') id: string, @GetCurrentUser() user: any) {
    return this.ordersService.getOrder(id, user.id);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: '取消订单' })
  async cancelOrder(@Param('id') id: string, @GetCurrentUser() user: any) {
    return this.ordersService.cancelOrder(id, user.id);
  }
}
