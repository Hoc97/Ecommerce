import { ENUM_EMAIL_VERIFY_STATUS } from '../enum/email.verify.status';

export interface ResendVerifyEmailPayload {
  message: string;
  status: ENUM_EMAIL_VERIFY_STATUS;
  email?: string;
}
