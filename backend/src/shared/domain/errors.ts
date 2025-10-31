export interface BaseError {
  readonly name: string;
  readonly message: string;
}

export class ValidationError extends Error implements BaseError {
  constructor(readonly message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends Error implements BaseError {
  constructor(readonly message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class RepositoryError extends Error implements BaseError {
  constructor(readonly message: string) {
    super(message);
    this.name = 'RepositoryError';
  }
}

export class ExternalServiceError extends Error implements BaseError {
  constructor(readonly message: string) {
    super(message);
    this.name = 'ExternalServiceError';
  }
}

export type UseCaseError =
  | ValidationError
  | NotFoundError
  | RepositoryError
  | ExternalServiceError
  | Error;
