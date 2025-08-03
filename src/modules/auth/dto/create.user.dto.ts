import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, Matches, MinLength } from 'class-validator';
import { USER_MESSAGES } from '../../../common/constants/messages';

export class CreateUserDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'Email address',
  })
  @IsEmail({}, { message: USER_MESSAGES.PLEASE_ENTER_A_VALID_EMAIL })
  @IsNotEmpty({ message: USER_MESSAGES.EMAIL_IS_REQUIRED })
  email: string;

  @ApiProperty()
  @IsNotEmpty()
  @MinLength(8, {
    message: USER_MESSAGES.PASSWORD_MUST_CONTAIN_AT_LEAST_8_CHARACTERS,
  })
  @Matches(/[a-z]/, {
    message: USER_MESSAGES.PASSWORD_MUST_CONTAIN_AT_LEAST_ONE_LOWERCASE,
  })
  @Matches(/[A-Z]/, {
    message: USER_MESSAGES.PASSWORD_MUST_CONTAIN_AT_LEAST_ONE_UPPERCASE,
  })
  password: string;

  @ApiProperty()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty()
  @IsNotEmpty()
  lastName: string;
}
