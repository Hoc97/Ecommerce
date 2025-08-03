import {
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import * as pick from 'lodash/pick';
import { Model, Types } from 'mongoose';

import { USER_MESSAGES } from '../../common/constants/messages';
import { ErrorWithStatus } from '../../common/exceptions/error';
import { UserAccountPayload, UserPayload } from '../../models/payload/user.payload';
import { UserDocument } from '../../models/schema/user.schema';
import { SendEmailService } from '../email/send-email/service/send-email.service';
import { CreateUserDto } from './dto/create.user.dto';
import { SignInDto } from './dto/sign-in.dto';
import { ENUM_EMAIL_VERIFY_STATUS } from './enum/email.verify.status';
import { IAuthServiceInterface } from './interfaces/auth.interface';
import { ConfirmEmailPayload } from './interfaces/auth.payload.interface';
import { DecodedToken } from './interfaces/jwt-payload.interface';
import { ForgotPasswordTokenPayload } from './interfaces/jwt.interface';
import { ResendVerifyEmailPayload } from './interfaces/resend-verify-email.payload.interface';
import { SignInPayload } from './interfaces/sign-in-payload.interface';
import { JwtServiceCustom } from './jwt/jwt.service';

@Injectable()
export class AuthService implements IAuthServiceInterface {
  constructor(
    @InjectModel('User')
    private readonly userModel: Model<UserDocument>,
    private readonly sendEmailService: SendEmailService,
    private readonly jwtService: JwtServiceCustom,
  ) {}

  async signUp(user: CreateUserDto): Promise<{ message: string; data: UserPayload }> {
    const normalizedEmail = user.email.toLowerCase().trim();
    const existingUser = await this.userModel.findOne({
      email: normalizedEmail,
    });
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    // Hash the password
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(user.password, salt);
    //create confirmation token
    const confirmationVerifyToken = this.jwtService.generateEmailVerificationToken(normalizedEmail);

    // Create new user
    const newUser = new this.userModel({
      ...user,
      email: normalizedEmail,
      confirmationToken: confirmationVerifyToken,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    try {
      await newUser.save();
      await this.sendEmailService.sendVerifyRegisterEmail(newUser.firstName, normalizedEmail, confirmationVerifyToken);
    } catch (err) {
      throw new InternalServerErrorException('Registration failed. Please try again later.');
    }
    const safeUser: UserPayload = pick(newUser, ['email', 'firstName', 'lastName', 'roles']);
    return {
      message: USER_MESSAGES.SUCCESSFULLY_SIGNED_UP_PLEASE_VERIFY_YOUR_EMAIL,
      data: safeUser,
    };
  }

  async signIn(signInDto: SignInDto): Promise<SignInPayload> {
    const user = await this.userModel.findOne({
      email: signInDto.email.toLowerCase().trim(),
      isDeleted: { $ne: true },
    });

    if (!user) {
      throw new UnauthorizedException(USER_MESSAGES.INVALID_EMAIL);
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(signInDto.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException(USER_MESSAGES.INVALID_PASSWORD);
    }

    // Check if email is verified
    if (!user.emailConfirmed) {
      throw new ErrorWithStatus({
        message: USER_MESSAGES.PLEASE_VERIFY_YOUR_EMAIL_BEFORE_SIGNING_IN,
        statusCode: HttpStatus.FORBIDDEN,
      });
    }

    // Generate tokens
    const tokens = await this.jwtService.generateTokens(user);

    // Update refresh token in database
    user.refreshToken = tokens.refreshToken;
    await user.save();

    const userResponse: SignInPayload = {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
    return userResponse;
  }
  async signout(userId: string) {
    await this.userModel.updateOne({ _id: userId }, { $unset: { refreshToken: 1 } });
  }

  async refreshToken(refreshToken: string): Promise<SignInPayload> {
    try {
      // Verify the refresh token
      const payload = await this.jwtService.verifyRefreshToken(refreshToken);

      // Find the user and check if the refresh token matches
      const user = await this.userModel
        .findOne({
          _id: payload.sub,
          refreshToken: refreshToken,
          isDeleted: { $ne: true },
        })
        .select('-password');

      if (!user) {
        throw new UnauthorizedException(USER_MESSAGES.INVALID_REFRESH_TOKEN);
      }

      // Generate new tokens
      const tokens = await this.jwtService.generateTokens(user);

      // Update the user's refresh token
      await this.userModel.findByIdAndUpdate(user._id, {
        refreshToken: tokens.refreshToken,
      });
      const userResponse: SignInPayload = {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      };
      return userResponse;
    } catch (error) {
      throw new UnauthorizedException(USER_MESSAGES.INVALID_REFRESH_TOKEN);
    }
  }

  async verifyToken(token: string, isRefreshToken = false): Promise<DecodedToken> {
    try {
      return await this.jwtService.verifyAsync(token, isRefreshToken);
    } catch (error) {
      throw new UnauthorizedException(USER_MESSAGES.INVALID_TOKEN);
    }
  }

  async confirmEmail(token: string): Promise<ConfirmEmailPayload> {
    const { email } = await this.jwtService.verifyConfirmEmailToken(token);

    const user = await this.userModel.findOne({
      email: email,
      isDeleted: { $ne: true },
    });
    if (user?.emailConfirmed) {
      return {
        statusCode: HttpStatus.FORBIDDEN,
        status: ENUM_EMAIL_VERIFY_STATUS.VERIFIED,
        message: USER_MESSAGES.EMAIL_IS_ALREADY_VERIFIED,
      };
    }

    if (!user) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        status: ENUM_EMAIL_VERIFY_STATUS.INVALID,
        message: USER_MESSAGES.INVALID_TOKEN,
      };
    }
    user.emailConfirmed = true;
    user.confirmationToken = null;
    user.updatedAt = new Date();
    try {
      await user.save();
      await this.sendEmailService.sendWelcomeEmail(user.firstName, email);
    } catch (error) {
      console.error('Failed to send welcome email:', error);
      throw new InternalServerErrorException('Failed to send welcome email');
    }

    return {
      statusCode: HttpStatus.OK,
      status: ENUM_EMAIL_VERIFY_STATUS.SUCCESSFULLY,
      message: USER_MESSAGES.EMAIL_VERIFICATION_SUCCESSFULL,
      email,
    };
  }

  async emailExists(email: string): Promise<boolean> {
    const normalizedEmail = email.toLowerCase().trim();
    const user = await this.userModel
      .findOne({
        email: normalizedEmail,
        isDeleted: { $ne: true },
      })
      .exec();
    if (!user) {
      return false;
    }
    return true;
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    const user = (await this.userModel
      .findOne({
        email,
        isDeleted: { $ne: true },
      })
      .exec()) as UserPayload;

    if (!user) {
      throw new NotFoundException(USER_MESSAGES.USER_WITH_THIS_EMAIL_DOES_NOT_EXIST);
    }

    const payload = { email: user.email, role: user.roles } as ForgotPasswordTokenPayload;
    const forgotPasswordToken = await this.jwtService.signForgotPasswordToken(payload);
    await this.userModel.updateOne(
      { _id: user._id },
      {
        $set: {
          forgotPasswordToken,
          updatedAt: new Date(),
        },
      },
    );

    try {
      await this.sendEmailService.sendForgotPasswordEmail(user.firstName, email, forgotPasswordToken);
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      throw new Error(USER_MESSAGES.FAILED_TO_SEND_PASSWORD_RESET_EMAIL);
    }

    return { message: USER_MESSAGES.CHECK_EMAIL_TO_RESET_PASSWORD };
  }

  private async _verifyForgotPasswordToken(
    token: string,
  ): Promise<{ decoded: ForgotPasswordTokenPayload; user: UserDocument }> {
    let decoded: ForgotPasswordTokenPayload;

    try {
      decoded = await this.jwtService.verifyForgotPasswordToken(token);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new ErrorWithStatus({
          message: USER_MESSAGES.EXPIRED_FORGOT_PASSWORD_TOKEN,
          statusCode: HttpStatus.UNAUTHORIZED,
        });
      }

      throw new ErrorWithStatus({
        message: USER_MESSAGES.INVALID_FORGOT_PASSWORD_TOKEN,
        statusCode: HttpStatus.UNAUTHORIZED,
      });
    }

    const user = await this.userModel.findOne({ email: decoded.email, isDeleted: { $ne: true } });

    if (!user || user.forgotPasswordToken !== token) {
      throw new ErrorWithStatus({
        message: USER_MESSAGES.INVALID_FORGOT_PASSWORD_TOKEN,
        statusCode: HttpStatus.UNAUTHORIZED,
      });
    }

    return {
      decoded,
      user,
    };
  }

  async verifyForgotPasswordToken(token: string): Promise<{ message: string }> {
    await this._verifyForgotPasswordToken(token);
    return { message: USER_MESSAGES.VERIFY_FORGOT_PASSWORD_SUCCESS };
  }

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    const { user } = await this._verifyForgotPasswordToken(token);

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await this.userModel.updateOne(
      { _id: user._id },
      {
        $set: {
          password: hashedPassword,
          forgotPasswordToken: null,
          refreshToken: null,
          updatedAt: new Date(),
        },
      },
    );

    return { message: USER_MESSAGES.PASSWORD_RESET_SUCCESS };
  }

  async resendVerifyEmail(email: string): Promise<ResendVerifyEmailPayload> {
    try {
      const normalizedEmail = email.toLowerCase().trim();

      const user = await this.userModel.findOne({
        email: normalizedEmail,
        isDeleted: { $ne: true },
      });

      if (!user) {
        throw new NotFoundException('User with this email does not exist');
      }

      if (user.emailConfirmed) {
        return {
          status: ENUM_EMAIL_VERIFY_STATUS.VERIFIED,
          message: USER_MESSAGES.EMAIL_IS_ALREADY_VERIFIED,
        };
      }

      const confirmationToken = this.jwtService.generateEmailVerificationToken(normalizedEmail);

      user.confirmationToken = confirmationToken;
      user.updatedAt = new Date();
      await user.save();

      await this.sendEmailService.sendVerifyRegisterEmail(user.firstName, normalizedEmail, confirmationToken);

      return {
        status: ENUM_EMAIL_VERIFY_STATUS.SUCCESSFULLY,
        message: USER_MESSAGES.VERIFICATION_EMAIL_HAS_BEEN_RESENT_SUCCESSFULLY,
        email: normalizedEmail,
      };
    } catch (error) {
      console.error(`Failed to resend verification email: ${error.message}`, {
        email: email.replace(/^(.{3})(.*)(@.*)$/, '$1***$3'),
        error: error,
      });

      if (error instanceof NotFoundException) {
        throw error;
      }

      if (error.message.includes('Failed to send verification email')) {
        throw new HttpException('Failed to send verification email', HttpStatus.INTERNAL_SERVER_ERROR);
      }

      throw new HttpException('Failed to process resend verification request', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async userAccount(id: Types.ObjectId): Promise<UserAccountPayload> {
    const userDoc = (await this.userModel.findById(id))?.toJSON();
    const user: UserPayload = pick(userDoc, ['id', 'email', 'firstName', 'lastName', 'roles']);
    if (!user) {
      throw new NotFoundException(USER_MESSAGES.USER_NOT_FOUND);
    }
    return user as UserAccountPayload;
  }
}
