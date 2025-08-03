import { ApiProperty } from '@nestjs/swagger';
export class SignInDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'Email address',
  })
  email: string;

  @ApiProperty({
    example: 'Password123',
    description: 'Password',
  })
  password: string;
}
