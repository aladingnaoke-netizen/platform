import {
  IsString,
  IsEnum,
  IsOptional,
  IsInt,
  IsArray,
  ValidateNested,
  IsNumber,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Category, GradingCompany } from '@collecthub/shared';

export class ImageAssetDto {
  @ApiProperty({ example: 'https://example.com/image.jpg' })
  @IsString()
  url: string;

  @ApiProperty({ example: 'https://example.com/thumb.jpg' })
  @IsString()
  thumbnailUrl: string;

  @ApiProperty({ example: 800 })
  @IsInt()
  width: number;

  @ApiProperty({ example: 800 })
  @IsInt()
  height: number;

  @ApiProperty({ example: 50000 })
  @IsInt()
  size: number;

  @ApiProperty({ example: 'image/jpeg' })
  @IsString()
  mimeType: string;

  @ApiProperty({ example: 0 })
  @IsInt()
  order: number;
}

export class CreateProductDto {
  @ApiProperty({ example: 'Michael Jordan 1986 Fleer #57' })
  @IsString()
  title: string;

  @ApiProperty({ example: '经典乔丹新秀卡' })
  @IsString()
  description: string;

  @ApiProperty({ enum: Category, example: 'SPORTS_CARDS' })
  @IsEnum(Category)
  category: Category;

  @ApiProperty({ example: 1986, required: false })
  @IsOptional()
  @IsInt()
  year?: number;

  @ApiProperty({ example: 'Michael Jordan', required: false })
  @IsOptional()
  @IsString()
  player?: string;

  @ApiProperty({ example: 'Chicago Bulls', required: false })
  @IsOptional()
  @IsString()
  team?: string;

  @ApiProperty({ example: 'Rookie', required: false })
  @IsOptional()
  @IsString()
  variant?: string;

  @ApiProperty({ enum: GradingCompany, example: 'PSA', required: false })
  @IsOptional()
  @IsEnum(GradingCompany)
  gradingCompany?: GradingCompany;

  @ApiProperty({ example: 9, required: false })
  @IsOptional()
  @IsNumber()
  grade?: number;

  @ApiProperty({ type: [ImageAssetDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImageAssetDto)
  images: ImageAssetDto[];
}
