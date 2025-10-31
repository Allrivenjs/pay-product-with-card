import type { CustomersRepositoryPort } from '../../domain/ports/customers-repository.port';
import type { Result } from '../../../../shared/domain/result';
import { andThen, ok } from '../../../../shared/domain/result';
import type { UseCaseError } from '../../../../shared/domain/errors';
import { mapCustomerToView } from '../mappers/customer.mapper';
import type { CustomerViewDto } from '../dto/customer.view';
import { validate as uuidValidate } from 'uuid';
import { ValidationError } from '../../../../shared/domain/errors';

export class GetCustomerByIdUseCase {
  constructor(private readonly customersRepository: CustomersRepositoryPort) {}

  async execute(id: string): Promise<Result<CustomerViewDto, UseCaseError>> {
    if (!uuidValidate(id)) {
      return {
        ok: false,
        error: new ValidationError('id must be a valid UUID'),
      };
    }
    const domainResult = await this.customersRepository.findById(id);
    return andThen(domainResult, (customer) => ok(mapCustomerToView(customer)));
  }
}

