import { IsEmail, IsString, MinLength, MaxLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com', description: '邮箱地址' })
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  email: string;

  @ApiProperty({ example: 'username123', description: '用户名', minLength: 3, maxLength: 20 })
  @IsString()
  @MinLength(3, { message: '用户名至少需要 3 个字符' })
  @MaxLength(20, { message: '用户名最多 20 个字符' })
  username: string;

  @ApiProperty({ example: 'Password123', description: '密码，需包含大小写字母' })
  @IsString()
  @MinLength(8, { message: '密码至少需要 8 个字符' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z]).*$/, {
    message: '密码需包含大小写字母',
  })
  password: string;

  @ApiProperty({ example: 'Password123', description: '确认密码' })
  @IsString()
  confirmPassword: string;
}
