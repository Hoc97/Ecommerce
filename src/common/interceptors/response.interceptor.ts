import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, any> {
  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<any> {
    const ctx = context.switchToHttp();
    const response = ctx.getResponse();
    return next.handle().pipe(
      map((data: any) => {
        let filteredData: any;
        let statusCode: number | undefined, message: string | undefined;

        if (typeof data === 'object' && data !== null && !Array.isArray(data)) {
          ({ statusCode, message, ...filteredData } = data);
          filteredData = Object.keys(filteredData).length > 0 ? filteredData.data || filteredData : null;
          if (statusCode) {
            response.status(statusCode);
          }
        } else {
          filteredData = data;
        }

        return {
          statusCode: statusCode || response.statusCode || 200,
          message: message || 'Success',
          data: filteredData,
        };
      }),
    );
  }
}
