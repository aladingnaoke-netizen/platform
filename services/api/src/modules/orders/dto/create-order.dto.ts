import { IsArray, IsString, IsEnum, IsNotEmpty, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddressDto {
  @ApiProperty({ example: '张三' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ example: '上海市浦东新区' })
  @IsString()
  @IsNotEmpty()
  street: string;

  @ApiProperty({ example: '上海' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: '上海市' })
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty({ example: '200120' })
  @IsString()
  @IsNotEmpty()
  zipCode: string;

  @ApiProperty({ example: '中国' })
  @IsString()
  @IsNotEmpty()
  country: string;

  @ApiProperty({ example: '+86 13800000000' })
  @IsString()
  @IsNotEmpty()
  phone: string;
}

export class CreateOrderDto {
  @ApiProperty({ example: ['item1', 'item2'] })
  @IsArray()
  @IsString({ each: true })
  cartItemIds: string[];

  @ApiProperty({ type: AddressDto })
  @ValidateNested()
  shippingAddress: AddressDto;

  @ApiProperty({ enum: ['stripe', 'paypal'], example: 'stripe' })
  @IsEnum(['stripe', 'paypal'])
  paymentMethod: string;
}
