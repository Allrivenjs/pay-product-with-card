import type { CustomersRepositoryPort } from '../../domain/ports/customers-repository.port';
import type { Result } from '../../../../shared/domain/result';
import { andThen, ok } from '../../../../shared/domain/result';
import type { UseCaseError } from '../../../../shared/domain/errors';
import { ValidationError } from '../../../../shared/domain/errors';
import { mapCustomerToView } from '../mappers/customer.mapper';
import type { CustomerViewDto } from '../dto/customer.view';
import { isEmail } from 'validator';

export class FindCustomerByEmailUseCase {
  constructor(private readonly customersRepository: CustomersRepositoryPort) {}

  async execute(email: string): Promise<Result<CustomerViewDto, UseCaseError>> {
    if (!email || !isEmail(email.trim())) {
      return {
        ok: false,
        error: new ValidationError('Email must be a valid email address'),
      };
    }
    const domainResult = await this.customersRepository.findByEmail(
      email.trim(),
    );
    return andThen(domainResult, (customer) => ok(mapCustomerToView(customer)));
  }
}

