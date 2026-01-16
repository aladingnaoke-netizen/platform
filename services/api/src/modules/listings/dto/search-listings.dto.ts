import { IsOptional, IsInt, Min, Max, IsEnum, IsString, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Category, GradingCompany, SortOption } from '@collecthub/shared';

export class SearchListingsDto {
  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number;

  @ApiProperty({ example: 20, required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  limit?: number;

  @ApiProperty({ enum: SortOption, example: 'NEWEST', required: false })
  @IsOptional()
  @IsEnum(SortOption)
  sort?: SortOption;

  @ApiProperty({ enum: Category, example: 'SPORTS_CARDS', required: false })
  @IsOptional()
  @IsEnum(Category)
  category?: Category;

  @ApiProperty({ example: 50, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  minPrice?: number;

  @ApiProperty({ example: 500, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  maxPrice?: number;

  @ApiProperty({ enum: GradingCompany, example: 'PSA', required: false })
  @IsOptional()
  @IsEnum(GradingCompany)
  gradingCompany?: GradingCompany;

  @ApiProperty({ example: 7, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10)
  @Type(() => Number)
  minGrade?: number;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10)
  @Type(() => Number)
  maxGrade?: number;

  @ApiProperty({ example: 'Michael Jordan', required: false })
  @IsOptional()
  @IsString()
  player?: string;

  @ApiProperty({ example: 'Chicago Bulls', required: false })
  @IsOptional()
  @IsString()
  team?: string;

  @ApiProperty({ example: 'Fleer', required: false })
  @IsOptional()
  @IsString()
  keyword?: string;
}
