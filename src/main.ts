import { HttpStatus, ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { ValidationError } from 'class-validator';
import { AppModule } from './app.module';
import { DefaultErrorHandler } from './common/exceptions/defaultErrorHandler';
import { ErrorWithStatus } from './common/exceptions/error';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { initSentry } from './config/sentry.config';
import setupSwagger from './config/swagger.config';
import { SeederService } from './modules/seeder/seeder.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  initSentry(configService);

  const allowedOrigins = configService.get<string>('ALLOWED_ORIGINS');
  const whitelist = allowedOrigins?.split(',').map((origin) => origin.trim()) || ['*'];
  const seeder = app.get(SeederService);
  await seeder.seedAdmin();

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || whitelist.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Origin', 'X-Requested-With'],
    exposedHeaders: ['Content-Length', 'Content-Range'],
    credentials: true,
    maxAge: 86400,
  });

  setupSwagger(app);
  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
  });
  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      exceptionFactory: (errors: ValidationError[]) => {
        return new ErrorWithStatus({
          statusCode: HttpStatus.BAD_REQUEST,
          message: Object.values(errors[0]?.constraints || '')[0],
          error: HttpStatus[HttpStatus.BAD_REQUEST],
        });
      },
    }),
  );
  app.useGlobalFilters(new DefaultErrorHandler());
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap()
  .then(() => {
    console.log(`Server is running on port ${process.env.PORT ?? 3000}`);
  })
  .catch((error) => {
    console.error('Error starting the server:', error);
  });
