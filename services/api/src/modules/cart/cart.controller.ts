import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CartService } from './cart.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetCurrentUser } from '../auth/decorators/get-current-user.decorator';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@ApiTags('cart')
@Controller('cart')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CartController {
  constructor(private cartService: CartService) {}

  @Post('items')
  @ApiOperation({ summary: '添加商品到购物车' })
  async addToCart(@GetCurrentUser() user: any, @Body() addToCartDto: AddToCartDto) {
    return this.cartService.addToCart(user.id, addToCartDto);
  }

  @Get()
  @ApiOperation({ summary: '获取购物车' })
  async getCart(@GetCurrentUser() user: any) {
    return this.cartService.getCart(user.id);
  }

  @Put('items/:itemId')
  @ApiOperation({ summary: '更新购物车商品数量' })
  async updateCartItem(
    @GetCurrentUser() user: any,
    @Param('itemId') itemId: string,
    @Body() updateCartItemDto: UpdateCartItemDto
  ) {
    return this.cartService.updateCartItem(user.id, itemId, updateCartItemDto.quantity);
  }

  @Delete('items/:itemId')
  @ApiOperation({ summary: '从购物车删除商品' })
  async removeFromCart(@GetCurrentUser() user: any, @Param('itemId') itemId: string) {
    return this.cartService.removeFromCart(user.id, itemId);
  }

  @Delete()
  @ApiOperation({ summary: '清空购物车' })
  async clearCart(@GetCurrentUser() user: any) {
    return this.cartService.clearCart(user.id);
  }
}
