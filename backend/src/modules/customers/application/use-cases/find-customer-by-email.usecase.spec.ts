import { FindCustomerByEmailUseCase } from './find-customer-by-email.usecase';
import type { CustomersRepositoryPort } from '../../domain/ports/customers-repository.port';
import { ok, err } from '../../../../shared/domain/result';
import {
  NotFoundError,
  RepositoryError,
  ValidationError,
} from '../../../../shared/domain/errors';
import { Customer } from '../../domain/customer';
import { v4 as uuidv4 } from 'uuid';

describe('FindCustomerByEmailUseCase', () => {
  let useCase: FindCustomerByEmailUseCase;
  let repository: jest.Mocked<CustomersRepositoryPort>;
  let findByEmailMock: jest.Mock;

  beforeEach(() => {
    findByEmailMock = jest.fn();
    repository = {
      findByEmail: findByEmailMock,
      findById: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<CustomersRepositoryPort>;

    useCase = new FindCustomerByEmailUseCase(repository);
  });

  const createCustomer = (email: string): Customer => {
    const result = Customer.create({
      id: uuidv4(),
      email,
      fullName: 'John Doe',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    if (!result.ok) throw new Error('Failed to create Customer');
    return result.value;
  };

  describe('execute', () => {
    it('should return customer when repository succeeds', async () => {
      const email = 'test@example.com';
      const customer = createCustomer(email);
      findByEmailMock.mockResolvedValue(ok(customer));

      const result = await useCase.execute(email);

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.email).toBe(email);
        expect(result.value.fullName).toBe(customer.fullName);
      }
      expect(findByEmailMock).toHaveBeenCalledWith(email.trim());
    });

    it('should trim email before searching', async () => {
      const email = '  test@example.com  ';
      const customer = createCustomer('test@example.com');
      findByEmailMock.mockResolvedValue(ok(customer));

      const result = await useCase.execute(email);

      expect(result.ok).toBe(true);
      expect(findByEmailMock).toHaveBeenCalledWith('test@example.com');
    });

    it('should return ValidationError when email is invalid', async () => {
      const invalidEmail = 'not-an-email';
      const result = await useCase.execute(invalidEmail);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(ValidationError);
        expect(result.error.message).toContain('valid email');
      }
      expect(findByEmailMock).not.toHaveBeenCalled();
    });

    it('should return ValidationError when email is empty', async () => {
      const result = await useCase.execute('');

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(ValidationError);
      }
      expect(findByEmailMock).not.toHaveBeenCalled();
    });

    it('should return NotFoundError when customer not found', async () => {
      const email = 'notfound@example.com';
      const error = new NotFoundError(`Customer with email ${email} not found`);
      findByEmailMock.mockResolvedValue(err(error));

      const result = await useCase.execute(email);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(NotFoundError);
        expect(result.error.message).toContain('not found');
      }
      expect(findByEmailMock).toHaveBeenCalledWith(email.trim());
    });

    it('should return RepositoryError when repository fails', async () => {
      const email = 'test@example.com';
      const error = new RepositoryError('Database error');
      findByEmailMock.mockResolvedValue(err(error));

      const result = await useCase.execute(email);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(RepositoryError);
      }
      expect(findByEmailMock).toHaveBeenCalledWith(email.trim());
    });
  });
});
