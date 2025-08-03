import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  clientUrl: process.env.CLIENT_URL || '',
  seedAdmin: process.env.SEED_ADMIN || '',
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || '',
  forgotPasswordTokenExpiresIn: process.env.FORGOT_PASSWORD_TOKEN_EXPIRES_IN || '1h',
  emailVerificationTokenExpiresIn: process.env.EMAIL_CONFIRMATION_TOKEN_EXPIRED || '1h',
  accessTokenExpiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '1d',
  refreshTokenExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '30d',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || '',
  sentryDsn: process.env.SENTRY_DSN || '',
  nodeEnv: process.env.NODE_ENV || 'development',
}));
