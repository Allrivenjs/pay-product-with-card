import { Result } from '../../../../shared/domain/result';
import {
  NotFoundError,
  RepositoryError,
} from '../../../../shared/domain/errors';
import { Customer } from '../customer';

export interface CustomersRepositoryPort {
  save(customer: Customer): Promise<Result<Customer, RepositoryError>>;

  findById(
    id: string,
  ): Promise<Result<Customer, NotFoundError | RepositoryError>>;

  findByEmail(
    email: string,
  ): Promise<Result<Customer, NotFoundError | RepositoryError>>;
}

