import { JwtPayload } from 'jsonwebtoken';

export interface ForgotPasswordTokenPayload extends JwtPayload {
  email: string;
  role: string;
}

export interface ConfirmEmailTokenPayload extends JwtPayload {
  email: string;
}
export interface IJwtServiceCustom {
  signForgotPasswordToken(payload: ForgotPasswordTokenPayload): Promise<string>;
  generateEmailVerificationToken(email: string): string;
  verifyForgotPasswordToken(token: string): Promise<ForgotPasswordTokenPayload>;
  verifyConfirmEmailToken(token: string): Promise<ConfirmEmailTokenPayload>;
  verifyForgotPasswordToken(token: string): Promise<ForgotPasswordTokenPayload>;
}
