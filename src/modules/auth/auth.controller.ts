import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { USER_MESSAGES } from '../../common/constants/messages';
import { UserAccountPayload, UserPayload } from '../../models/payload/user.payload';
import { AuthService } from './auth.service';
import { CreateUserDto } from './dto/create.user.dto';
import { ResendEmailVerifyDto } from './dto/email.verify.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SignInDto } from './dto/sign-in.dto';
import { VerifyForgotPasswordDto } from './dto/verify-forgot-password.dto';
import { ENUM_EMAIL_VERIFY_STATUS } from './enum/email.verify.status';
import { JwtAccessGuard } from './guards/jwt-access.guard';
import { ConfirmEmailPayload } from './interfaces/auth.payload.interface';
import { ResendVerifyEmailPayload } from './interfaces/resend-verify-email.payload.interface';
import { JwtAccessGuardPayload } from './interfaces/sign-in-payload.interface';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';

@Controller({
  path: 'auth',
  version: '1',
})
@ApiTags('Auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('sign-up')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create new user account' })
  @ApiResponse({ status: 201, description: 'User successfully created' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 409, description: 'Email already exists' })
  async create(@Body() createUserDto: CreateUserDto): Promise<{ message: string; data: UserPayload }> {
    const respond = await this.authService.signUp(createUserDto);
    return respond;
  }

  @Post('sign-in')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign in user' })
  @ApiResponse({ status: HttpStatus.OK, description: USER_MESSAGES.SUCCESSFULLY_SIGNED_IN })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: USER_MESSAGES.UNAUTHORIZED })
  async signIn(@Body() signInDto: SignInDto) {
    return this.authService.signIn(signInDto);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({ status: HttpStatus.OK, description: USER_MESSAGES.SUCCESSFULLY_REFRESHED_TOKEN })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: USER_MESSAGES.UNAUTHORIZED })
  async refreshToken(@Body() refreshTokenDto: RefreshTokenDto) {
    try {
      return await this.authService.refreshToken(refreshTokenDto.refreshToken);
    } catch (error) {
      throw error;
    }
  }

  @Post('sign-out')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAccessGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Signout (Logout)' })
  @ApiResponse({ status: HttpStatus.OK, description: USER_MESSAGES.SIGNED_OUT_SUCCESSFUL })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: USER_MESSAGES.UNAUTHORIZED })
  async signOut(@Req() req) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new UnauthorizedException(USER_MESSAGES.USER_NOT_AUTHENTICATED);
    }
    await this.authService.signout(userId);
    return { message: USER_MESSAGES.SIGNED_OUT_SUCCESSFUL };
  }

  @Get('email-verifications')
  @ApiOperation({ summary: 'Confirm user email' })
  @ApiResponse({ status: HttpStatus.OK, description: ENUM_EMAIL_VERIFY_STATUS.SUCCESSFULLY })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: ENUM_EMAIL_VERIFY_STATUS.VERIFIED })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: ENUM_EMAIL_VERIFY_STATUS.INVALID })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: ENUM_EMAIL_VERIFY_STATUS.EXPIRED })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: ENUM_EMAIL_VERIFY_STATUS.NOT_FOUND })
  async confirmEmail(@Query('token') token: string): Promise<ConfirmEmailPayload> {
    const result = await this.authService.confirmEmail(token);
    return result;
  }

  @Get('email-exists')
  @ApiOperation({ summary: 'Check if email exists' })
  @ApiQuery({ name: 'email', required: true, type: String })
  @ApiResponse({ status: 200, description: 'Email check completed' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid email' })
  async checkEmailExists(@Query('email') email: string): Promise<boolean> {
    if (!email) {
      throw new BadRequestException('Email is required');
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new BadRequestException('Invalid email format');
    }

    return this.authService.emailExists(email);
  }

  @Post('resend-verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resend verify email' })
  @ApiResponse({ status: 200, description: 'Verification email sent successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid email' })
  async resendVerifyEmail(@Body() resendEmailVerifyDto: ResendEmailVerifyDto): Promise<ResendVerifyEmailPayload> {
    return this.authService.resendVerifyEmail(resendEmailVerifyDto.email);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Forgot password' })
  @ApiBody({ type: ForgotPasswordDto })
  @ApiResponse({ status: 200, description: 'Password reset email sent successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async forgotPassword(@Body() body: ForgotPasswordDto) {
    return this.authService.forgotPassword(body.email);
  }

  @Post('verify-forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify forgot password token' })
  @ApiBody({ type: VerifyForgotPasswordDto })
  @ApiResponse({ status: 200, description: 'Token is valid' })
  @ApiResponse({ status: 401, description: 'Invalid or expired token' })
  async verifyForgotPassword(@Body() body: VerifyForgotPasswordDto) {
    return this.authService.verifyForgotPasswordToken(body.forgotPasswordToken);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password using forgot password token' })
  @ApiBody({ type: ResetPasswordDto })
  @ApiResponse({ status: 200, description: 'Password reset successfully' })
  @ApiResponse({ status: 400, description: 'Validation error (e.g. confirmPassword does not match)' })
  @ApiResponse({ status: 401, description: 'Token expired or invalid' })
  async resetPassword(@Body() body: ResetPasswordDto) {
    return this.authService.resetPassword(body.forgotPasswordToken, body.newPassword);
  }

  @Get('me')
  @UseGuards(JwtAccessGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get user detail' })
  @ApiResponse({ status: 200, description: 'User detail retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async userDetail(@Req() req: JwtAccessGuardPayload): Promise<UserAccountPayload> {
    const userId = req.user.sub;
    if (!userId) {
      throw new UnauthorizedException(USER_MESSAGES.ACCESS_TOKEN_UNAUTHORIZED);
    }

    return this.authService.userAccount(userId);
  }
}
