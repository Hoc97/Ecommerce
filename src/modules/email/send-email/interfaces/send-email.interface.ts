import { SendEmailPayload } from './send-email-payload.interface';

export interface ISendEmailService {
  sendEmail(payload: SendEmailPayload): Promise<string>;
  sendVerifyRegisterEmail(firstName: string, to: string, token: string): Promise<string>;
  sendForgotPasswordEmail(firstName: string, to: string, token: string, template: string): Promise<string>;
}
