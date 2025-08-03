import { HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { plainToInstance } from 'class-transformer';

import { validateSync } from 'class-validator';
import { USER_MESSAGES } from '../../../common/constants/messages';
import { ErrorWithStatus } from '../../../common/exceptions/error';
import { UserDocument } from '../../../models/schema/user.schema';
import { EmailVerifyDto } from '../../auth/dto/email.verify.dto';
import {
  ConfirmEmailTokenPayload,
  ForgotPasswordTokenPayload,
  IJwtServiceCustom,
} from '../../auth/interfaces/jwt.interface';

@Injectable()
export class JwtServiceCustom implements IJwtServiceCustom {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private getJwtSecret(): string {
    const secretKey = this.configService.get<string>('app.jwtSecret');
    if (!secretKey) {
      throw new Error(USER_MESSAGES.JWT_SECRET_IS_NOT_CONFIGURED);
    }
    return secretKey;
  }

  private getJwtRefreshSecret(): string {
    const secretKey = this.configService.get<string>('app.jwtRefreshSecret');
    if (!secretKey) {
      throw new Error(USER_MESSAGES.JWT_REFRESH_SECRET_IS_NOT_CONFIGURED);
    }
    return secretKey;
  }

  private getForgotPasswordTokenExpiresIn(): string {
    const expiresIn = this.configService.get<string>('app.forgotPasswordTokenExpiresIn');
    if (!expiresIn) {
      throw new Error(USER_MESSAGES.JWT_FORGOT_PASSWORD_EXPIRATION_TIME_IS_NOT_CONFIGURED);
    }
    return expiresIn;
  }

  private getEmailVerificationTokenExpiresIn(): string {
    const expiresIn = this.configService.get<string>('app.emailVerificationTokenExpiresIn');
    if (!expiresIn) {
      throw new Error(USER_MESSAGES.JWT_EMAIL_VERIFICATION_EXPIRATION_TIME_IS_NOT_CONFIGURED);
    }
    return expiresIn;
  }

  async generateTokens(user: UserDocument) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        {
          sub: user._id,
          email: user.email,
          role: user.roles,
        },
        {
          secret: this.configService.get<string>('app.jwtSecret'),
          expiresIn: this.configService.get<string>('app.accessTokenExpiresIn'),
        },
      ),
      this.jwtService.signAsync(
        {
          sub: user._id,
        },
        {
          secret: this.configService.get<string>('app.jwtRefreshSecret'),
          expiresIn: this.configService.get<string>('app.refreshTokenExpiresIn'),
        },
      ),
    ]);

    return { accessToken, refreshToken };
  }

  async verifyRefreshToken(token: string): Promise<any> {
    const secretKey = this.getJwtRefreshSecret();
    return this.jwtService.verifyAsync(token, {
      secret: secretKey,
    });
  }

  async verifyAsync(token: string, isRefreshToken: boolean): Promise<any> {
    const secret = isRefreshToken ? this.getJwtRefreshSecret() : this.getJwtSecret();
    return this.jwtService.verifyAsync(token, {
      secret,
    });
  }

  async signForgotPasswordToken(payload: ForgotPasswordTokenPayload): Promise<string> {
    const secretKey = this.getJwtSecret();
    const expiresIn = this.getForgotPasswordTokenExpiresIn();

    return this.jwtService.signAsync(payload, {
      secret: secretKey,
      expiresIn: expiresIn,
    });
  }

  generateEmailVerificationToken(email: string): string {
    const emailDto = plainToInstance(EmailVerifyDto, { email });
    const errors = validateSync(emailDto);
    if (errors.length > 0) {
      throw new Error(`${USER_MESSAGES.INVALID_EMAIL_FORMAT}: ${email}`);
    }
    const payload = { email };
    const secretKey = this.getJwtSecret();
    const expiresIn = this.getEmailVerificationTokenExpiresIn();

    const token = this.jwtService.sign(payload, {
      secret: secretKey,
      expiresIn: expiresIn,
    });

    return token;
  }

  async verifyConfirmEmailToken(token: string): Promise<ConfirmEmailTokenPayload> {
    try {
      const secretKey = this.getJwtSecret();

      const decoded = await this.jwtService.verifyAsync(token, {
        secret: secretKey,
      });
      return decoded as ConfirmEmailTokenPayload;
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        const { email } = await this.jwtService.decode(token);
        throw new ErrorWithStatus({
          message: USER_MESSAGES.EMAIL_VERIFICATION_TOKEN_HAS_EXPIRED,
          statusCode: HttpStatus.BAD_REQUEST,
          error: 'EXPIRED',
          email,
        });
      }

      if (error.name === 'JsonWebTokenError') {
        throw new ErrorWithStatus({
          message: USER_MESSAGES.INVALID_EMAIL_VERIFICATION_TOKEN,
          statusCode: HttpStatus.BAD_REQUEST,
        });
      }

      if (error.message === 'JWT secret is not configured') {
        throw new ErrorWithStatus({
          message: USER_MESSAGES.JWT_CONFIGURATION_ERROR,
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        });
      }
      throw new ErrorWithStatus({
        message: USER_MESSAGES.FAILED_TO_VERIFY_EMAIL_TOKEN,
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      });
    }
  }

  async verifyForgotPasswordToken(token: string): Promise<ForgotPasswordTokenPayload> {
    const secretKey = this.getJwtSecret();

    const decoded = await this.jwtService.verifyAsync(token, {
      secret: secretKey,
    });
    return decoded as ForgotPasswordTokenPayload;
  }
}
