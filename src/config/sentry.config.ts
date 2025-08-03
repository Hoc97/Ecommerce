import { ConfigService } from '@nestjs/config';
import * as Sentry from '@sentry/nestjs';

export function initSentry(configService: ConfigService) {
  const sentryDsn = configService.get<string>('app.sentryDsn');
  const nodeEnv = configService.get<string>('app.nodeEnv');
  if (sentryDsn) {
    Sentry.init({
      dsn: sentryDsn,
      tracesSampleRate: nodeEnv === 'production' ? 0.2 : 1.0,
      sendDefaultPii: nodeEnv !== 'production',
      environment: nodeEnv || 'development',
    });
  }
}
