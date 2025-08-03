export interface SendEmailPayload {
  fromAddress?: string;
  toAddresses: string | string[];
  subject: string;
  body: string;
  replyToAddresses?: string | string[];
}
