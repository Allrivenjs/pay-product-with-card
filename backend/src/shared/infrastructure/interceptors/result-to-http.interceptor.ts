import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { isErr, Result } from '../../domain/result';
import type { UseCaseError } from '../../domain/errors';

@Injectable()
export class ResultToHttpInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      map((data: unknown) => {
        if (this.isResult(data)) {
          if (isErr(data)) {
            throw data.error;
          }
          return data.value;
        }
        return data;
      }),
    );
  }

  private isResult(data: unknown): data is Result<unknown, UseCaseError> {
    return (
      typeof data === 'object' &&
      data !== null &&
      'ok' in data &&
      (data.ok === true || data.ok === false)
    );
  }
}
