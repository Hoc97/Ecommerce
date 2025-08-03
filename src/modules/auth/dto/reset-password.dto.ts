import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MinLength } from 'class-validator';
import { USER_MESSAGES } from '../../../common/constants/messages';
import { Match } from '../../../common/decorators/match.decorator';

export class ResetPasswordDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...', description: 'Forgot password token from email' })
  @IsString()
  forgotPasswordToken: string;

  @ApiProperty({ example: 'newSecurePassword123', description: 'New password (min 8 characters)' })
  @IsString()
  @MinLength(8, {
    message: USER_MESSAGES.PASSWORD_MUST_CONTAIN_AT_LEAST_8_CHARACTERS,
  })
  @Matches(/[a-z]/, {
    message: USER_MESSAGES.PASSWORD_MUST_CONTAIN_AT_LEAST_ONE_LOWERCASE,
  })
  @Matches(/[A-Z]/, {
    message: USER_MESSAGES.PASSWORD_MUST_CONTAIN_AT_LEAST_ONE_UPPERCASE,
  })
  newPassword: string;

  @ApiProperty({ example: 'newSecurePassword123', description: 'Must match newPassword' })
  @IsString()
  @Match('newPassword', { message: USER_MESSAGES.CONFIRM_PASSWORD_DOES_NOT_MATCH_WITH_PASSWORD })
  confirmPassword: string;
}
