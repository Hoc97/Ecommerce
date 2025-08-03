import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class VerifyForgotPasswordDto {
  @ApiProperty({ example: 'forgotPasswordToken', description: 'User forgot password token' })
  @IsString()
  forgotPasswordToken: string;
}
