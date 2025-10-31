import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import {
  RepositoryError,
  NotFoundError,
  ValidationError,
} from '../../domain/errors';

@Catch(RepositoryError, NotFoundError, ValidationError)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(
    exception: RepositoryError | NotFoundError | ValidationError,
    host: ArgumentsHost,
  ): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status: HttpStatus;
    let message: string;

    if (exception instanceof RepositoryError) {
      status = HttpStatus.SERVICE_UNAVAILABLE;
      message = 'Database connection error. Please try again later.';
    } else if (exception instanceof NotFoundError) {
      status = HttpStatus.NOT_FOUND;
      message = exception.message;
    } else if (exception instanceof ValidationError) {
      status = HttpStatus.BAD_REQUEST;
      message = exception.message;
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'An unexpected error occurred';
    }

    response.status(status).json({
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
      path: ctx.getRequest<Request>().url,
    });
  }
}
