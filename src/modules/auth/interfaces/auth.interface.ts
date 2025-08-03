import { Types } from 'mongoose';
import { UserAccountPayload, UserPayload } from '../../../models/payload/user.payload';
import { CreateUserDto } from '../dto/create.user.dto';
import { SignInDto } from '../dto/sign-in.dto';
import { ConfirmEmailPayload } from './auth.payload.interface';
import { DecodedToken } from './jwt-payload.interface';
import { ResendVerifyEmailPayload } from './resend-verify-email.payload.interface';
import { SignInPayload } from './sign-in-payload.interface';

export interface IAuthServiceInterface {
  signUp(user: CreateUserDto): Promise<{ message: string; data: UserPayload }>;
  signIn(signInDto: SignInDto): Promise<SignInPayload>;
  refreshToken(refreshToken: string): Promise<SignInPayload>;
  verifyToken(token: string, isRefreshToken: boolean): Promise<DecodedToken>;
  confirmEmail(token: string): Promise<ConfirmEmailPayload>;
  emailExists(email: string): Promise<boolean>;
  resendVerifyEmail(email: string): Promise<ResendVerifyEmailPayload>;
  forgotPassword(email: string): Promise<{ message: string }>;
  userAccount(id: Types.ObjectId): Promise<UserAccountPayload>;
}
