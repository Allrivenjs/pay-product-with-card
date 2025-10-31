import type { CustomersRepositoryPort } from '../../domain/ports/customers-repository.port';
import type { Result } from '../../../../shared/domain/result';
import { andThen, err, ok } from '../../../../shared/domain/result';
import type { UseCaseError } from '../../../../shared/domain/errors';
import { ValidationError } from '../../../../shared/domain/errors';
import { Customer } from '../../domain/customer';
import { mapCustomerToView } from '../mappers/customer.mapper';
import type { CustomerViewDto } from '../dto/customer.view';
import type { CreateCustomerDto } from '../dto/create-customer.dto';
import { v4 as uuidv4 } from 'uuid';
import { isEmail } from 'validator';

export class CreateCustomerUseCase {
  constructor(private readonly customersRepository: CustomersRepositoryPort) {}

  async execute(
    dto: CreateCustomerDto,
  ): Promise<Result<CustomerViewDto, UseCaseError>> {
    // Validar email único
    const emailCheckResult = await this.customersRepository.findByEmail(
      dto.email,
    );
    // Si encuentra un cliente con ese email, es un error
    if (emailCheckResult.ok) {
      return err(
        new ValidationError(
          `Customer with email ${dto.email} already exists`,
        ),
      );
    }
    // Si el error es NotFoundError, está bien, significa que el email está disponible
    if (emailCheckResult.error.name !== 'NotFoundError') {
      return err(emailCheckResult.error);
    }

    // Validaciones adicionales en DTO
    if (!isEmail(dto.email.trim())) {
      return err(new ValidationError('Email must be a valid email address'));
    }
    if (!dto.fullName || dto.fullName.trim().length < 3) {
      return err(
        new ValidationError('Full name must have at least 3 characters'),
      );
    }

    // Crear entidad de dominio
    const now = new Date();
    const customerResult = Customer.create({
      id: uuidv4(),
      email: dto.email.trim().toLowerCase(),
      fullName: dto.fullName.trim(),
      phone: dto.phone?.trim() ?? undefined,
      address: dto.address?.trim() ?? undefined,
      city: dto.city?.trim() ?? undefined,
      postalCode: dto.postalCode?.trim() ?? undefined,
      createdAt: now,
      updatedAt: now,
    });

    if (!customerResult.ok) {
      return err(customerResult.error);
    }

    // Guardar en repositorio
    const saveResult = await this.customersRepository.save(customerResult.value);
    return andThen(saveResult, (customer) =>
      ok(mapCustomerToView(customer)),
    );
  }
}

