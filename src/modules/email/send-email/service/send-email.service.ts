import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as sendgrid from '@sendgrid/mail';
import * as fs from 'fs';
import * as path from 'path';
import { SendEmailPayload } from '../interfaces/send-email-payload.interface';
import { ISendEmailService } from '../interfaces/send-email.interface';
import { verifyRegisterEmailTemplate } from '../template/verify.register.email';

@Injectable()
export class SendEmailService implements ISendEmailService {
  private readonly fromAddress: string;
  private readonly forgotPassword: string;
  private readonly welcome: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('sendgrid.apiKey')!;
    this.fromAddress = this.configService.get<string>('sendgrid.fromAddress')!;
    this.forgotPassword = fs.readFileSync(path.resolve('public/templates/forgot-password.html'), 'utf8');
    this.welcome = fs.readFileSync(path.resolve('public/templates/welcome-email.html'), 'utf8');
    sendgrid.setApiKey(apiKey);
  }

  async sendEmail({
    fromAddress = this.fromAddress,
    toAddresses,
    subject,
    body,
    replyToAddresses,
  }: SendEmailPayload): Promise<string> {
    const replyTo = Array.isArray(replyToAddresses) ? replyToAddresses[0] : replyToAddresses;

    const msg: sendgrid.MailDataRequired = {
      to: toAddresses,
      from: fromAddress,
      subject,
      html: body,
      trackingSettings: {
        clickTracking: {
          enable: false,
          enableText: false,
        },
      },
      ...(replyTo ? { replyTo } : {}),
    };

    try {
      await sendgrid.send(msg);
      return '✅ Email sent successfully';
    } catch (error) {
      console.error('❌ Failed to send email:', error.response?.body || error);
      throw new Error('Email sending failed');
    }
  }

  async sendVerifyRegisterEmail(firstName: string, to: string, token: string): Promise<string> {
    const clientUrl = this.configService.get<string>('app.clientUrl')!;
    const body = verifyRegisterEmailTemplate(clientUrl, token, firstName);

    return this.sendEmail({
      toAddresses: to,
      subject: 'Please Verify Your Email Address',
      body,
    });
  }

  async sendForgotPasswordEmail(
    firstName: string,
    to: string,
    token: string,
    template: string = this.forgotPassword,
  ): Promise<string> {
    const clientUrl = this.configService.get<string>('app.clientUrl')!;
    const body = template
      .replaceAll('{{first_name}}', `${firstName}`)
      .replaceAll('{{reset_password_link}}', `${clientUrl}reset-password?token=${token}`)
      .replaceAll('{{instagram_link}}', 'https://www.instagram.com/the.avo.tree/')
      .replaceAll('{{facebook_link}}', 'https://www.facebook.com/the.avo.tree.nz/');
    return this.sendEmail({
      toAddresses: to,
      subject: 'Reset Your Password',
      body,
    });
  }

  async sendWelcomeEmail(firstName: string, to: string, template: string = this.welcome): Promise<string> {
    const clientUrl = this.configService.get<string>('app.clientUrl')!;
    const body = template
      .replaceAll('{{customer_name}}', `${firstName}`)
      .replaceAll('{{shop_now_link}}', `${clientUrl}shop`)
      .replaceAll('{{instagram_link}}', 'https://www.instagram.com/the.avo.tree/')
      .replaceAll('{{facebook_link}}', 'https://www.facebook.com/the.avo.tree.nz/');
    return this.sendEmail({
      toAddresses: to,
      subject: 'Your Avo Tree account has been created',
      body,
    });
  }
}
