import { HttpException, HttpStatus } from '@nestjs/common';
export interface ErrorWithStatusProps {
  message: any;
  statusCode: number;
  error?: string;
  [key: string]: any;
}

export class ErrorWithStatus extends HttpException {
  constructor({ message = '', statusCode, error, ...extraData }: ErrorWithStatusProps) {
    const responseBody = {
      message: message,
      error: error?.toUpperCase() ?? HttpStatus[statusCode] ?? 'ERROR',
      statusCode: statusCode,
      ...extraData,
    };

    super(responseBody, statusCode);
  }
}
