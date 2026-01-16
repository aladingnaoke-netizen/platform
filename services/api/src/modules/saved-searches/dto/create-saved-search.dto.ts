import { IsString, IsNotEmpty, IsBoolean, IsOptional, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SearchFiltersInput } from '@collecthub/shared';

export class CreateSavedSearchDto {
  @ApiProperty({ example: '我的收藏：篮球卡' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ type: Object })
  @ValidateNested()
  filters: SearchFiltersInput;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}
