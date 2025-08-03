import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';
import { Trim } from '../../../common/decorators/trim.decorator';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'user@example.com', description: 'User email' })
  @IsEmail()
  @Trim()
  @IsNotEmpty()
  email: string;
}
