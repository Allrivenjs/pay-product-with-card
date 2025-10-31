import { GetCustomerByIdUseCase } from './get-customer-by-id.usecase';
import type { CustomersRepositoryPort } from '../../domain/ports/customers-repository.port';
import { ok, err } from '../../../../shared/domain/result';
import {
  NotFoundError,
  RepositoryError,
  ValidationError,
} from '../../../../shared/domain/errors';
import { Customer } from '../../domain/customer';
import { v4 as uuidv4 } from 'uuid';

describe('GetCustomerByIdUseCase', () => {
  let useCase: GetCustomerByIdUseCase;
  let repository: jest.Mocked<CustomersRepositoryPort>;
  let findByIdMock: jest.Mock;

  beforeEach(() => {
    findByIdMock = jest.fn();
    repository = {
      findById: findByIdMock,
      findByEmail: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<CustomersRepositoryPort>;

    useCase = new GetCustomerByIdUseCase(repository);
  });

  const createCustomer = (): Customer => {
    const result = Customer.create({
      id: uuidv4(),
      email: 'test@example.com',
      fullName: 'John Doe',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    if (!result.ok) throw new Error('Failed to create Customer');
    return result.value;
  };

  it('should return customer when repository succeeds', async () => {
    const customer = createCustomer();
    findByIdMock.mockResolvedValue(ok(customer));

    const result = await useCase.execute(customer.id);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.id).toBe(customer.id);
      expect(result.value.email).toBe(customer.email);
      expect(result.value.fullName).toBe(customer.fullName);
    }
    expect(findByIdMock).toHaveBeenCalledWith(customer.id);
  });

  it('should return ValidationError when id is invalid UUID', async () => {
    const invalidId = 'not-a-uuid';
    const result = await useCase.execute(invalidId);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(ValidationError);
      expect(result.error.message).toContain('valid UUID');
    }
    expect(findByIdMock).not.toHaveBeenCalled();
  });

  it('should return NotFoundError when customer not found', async () => {
    const id = uuidv4();
    const error = new NotFoundError(`Customer with id ${id} not found`);
    findByIdMock.mockResolvedValue(err(error));

    const result = await useCase.execute(id);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(NotFoundError);
      expect(result.error.message).toContain('not found');
    }
    expect(findByIdMock).toHaveBeenCalledWith(id);
  });

  it('should return RepositoryError when repository fails', async () => {
    const id = uuidv4();
    const error = new RepositoryError('Database error');
    findByIdMock.mockResolvedValue(err(error));

    const result = await useCase.execute(id);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(RepositoryError);
    }
    expect(findByIdMock).toHaveBeenCalledWith(id);
  });
});
