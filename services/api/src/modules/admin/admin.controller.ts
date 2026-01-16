import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/get-current-user.decorator';
import { UserRole } from '@collecthub/shared';

@ApiTags('admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
@ApiBearerAuth()
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: '仪表板统计' })
  async getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('users')
  @ApiOperation({ summary: '获取用户列表' })
  async getUsers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('role') role?: string,
    @Query('keyword') keyword?: string
  ) {
    return this.adminService.getUsers(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
      role,
      keyword
    );
  }

  @Post('users/:id/ban')
  @ApiOperation({ summary: '封禁用户' })
  async banUser(@Param('id') id: string, @Body('reason') reason: string) {
    return this.adminService.banUser(id, reason);
  }

  @Post('users/:id/unban')
  @ApiOperation({ summary: '解封用户' })
  async unbanUser(@Param('id') id: string) {
    return this.adminService.unbanUser(id);
  }

  @Get('listings/pending')
  @ApiOperation({ summary: '获取待审核商品' })
  async getPendingListings(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.adminService.getPendingListings(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20
    );
  }

  @Get('orders')
  @ApiOperation({ summary: '获取所有订单' })
  async getAllOrders(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string
  ) {
    return this.adminService.getAllOrders(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
      status
    );
  }

  @Get('audit-logs')
  @ApiOperation({ summary: '获取操作日志' })
  async getAuditLogs(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('action') action?: string
  ) {
    return this.adminService.getAuditLogs(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 50,
      action
    );
  }

  @Get('reports/orders')
  @ApiOperation({ summary: '导出订单报表' })
  async exportOrders(@Query('startDate') startDate?: string, @Query('endDate') endDate?: string) {
    return this.adminService.exportOrders(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined
    );
  }

  @Get('reports/revenue')
  @ApiOperation({ summary: '导出收入报表' })
  async exportRevenue(@Query('startDate') startDate?: string, @Query('endDate') endDate?: string) {
    return this.adminService.exportRevenue(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined
    );
  }
}
