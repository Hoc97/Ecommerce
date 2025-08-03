import { registerAs } from '@nestjs/config';

export default registerAs(
  'sendgrid',
  (): Record<string, any> => ({
    apiKey: process.env.SENDGRID_API_KEY,
    fromAddress: process.env.SENDGRID_FROM_ADDRESS,
  }),
);
