import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { SentryExceptionCaptured } from '@sentry/nestjs';
import { Request, Response } from 'express';

@Catch()
export class DefaultErrorHandler implements ExceptionFilter {
  @SentryExceptionCaptured()
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const message =
      exception instanceof HttpException
        ? exception.getResponse()
        : exception && typeof exception === 'object' && 'message' in exception
          ? exception.message
          : 'Unknown error';

    if (message !== null && typeof message === 'object' && 'error' in message && typeof message.error === 'string') {
      message.error = message.error.toUpperCase();
    }

    if (!(exception instanceof HttpException)) {
      console.error('Unhandled exception:', exception);
    }

    response.status(status).json(
      exception instanceof HttpException
        ? message
        : {
            message,
            statusCode: status,
            error: HttpStatus[status] || 'INTERNAL_SERVER_ERROR',
            path: request.url,
          },
    );
  }
}
