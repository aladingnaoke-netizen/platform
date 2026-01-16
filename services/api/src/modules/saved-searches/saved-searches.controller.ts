import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SavedSearchesService } from './saved-searches.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetCurrentUser } from '../auth/decorators/get-current-user.decorator';
import { CreateSavedSearchDto } from './dto/create-saved-search.dto';
import { UpdateSavedSearchDto } from './dto/update-saved-search.dto';

@ApiTags('saved-searches')
@Controller('saved-searches')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SavedSearchesController {
  constructor(private savedSearchesService: SavedSearchesService) {}

  @Post()
  @ApiOperation({ summary: '创建保存搜索' })
  async create(@GetCurrentUser() user: any, @Body() createSavedSearchDto: CreateSavedSearchDto) {
    return this.savedSearchesService.create(user.id, createSavedSearchDto);
  }

  @Get()
  @ApiOperation({ summary: '获取保存的搜索列表' })
  async findAll(@GetCurrentUser() user: any) {
    return this.savedSearchesService.findAll(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取保存的搜索详情' })
  async findOne(@Param('id') id: string, @GetCurrentUser() user: any) {
    return this.savedSearchesService.findOne(id, user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新保存的搜索' })
  async update(
    @Param('id') id: string,
    @GetCurrentUser() user: any,
    @Body() updateSavedSearchDto: UpdateSavedSearchDto
  ) {
    return this.savedSearchesService.update(id, user.id, updateSavedSearchDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除保存的搜索' })
  async remove(@Param('id') id: string, @GetCurrentUser() user: any) {
    return this.savedSearchesService.remove(id, user.id);
  }

  @Post(':id/toggle')
  @ApiOperation({ summary: '启用/禁用保存的搜索' })
  async toggleEnabled(@Param('id') id: string, @GetCurrentUser() user: any) {
    return this.savedSearchesService.toggleEnabled(id, user.id);
  }
}
