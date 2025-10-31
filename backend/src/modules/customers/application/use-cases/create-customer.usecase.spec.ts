import { CreateCustomerUseCase } from './create-customer.usecase';
import type { CustomersRepositoryPort } from '../../domain/ports/customers-repository.port';
import { ok, err } from '../../../../shared/domain/result';
import {
  ValidationError,
  NotFoundError,
  RepositoryError,
} from '../../../../shared/domain/errors';
import { Customer } from '../../domain/customer';
import { v4 as uuidv4 } from 'uuid';

describe('CreateCustomerUseCase', () => {
  let useCase: CreateCustomerUseCase;
  let repository: jest.Mocked<CustomersRepositoryPort>;
  let findByEmailMock: jest.Mock;
  let saveMock: jest.Mock;

  beforeEach(() => {
    findByEmailMock = jest.fn();
    saveMock = jest.fn();
    repository = {
      findByEmail: findByEmailMock,
      findById: jest.fn(),
      save: saveMock,
    } as unknown as jest.Mocked<CustomersRepositoryPort>;

    useCase = new CreateCustomerUseCase(repository);
  });

  describe('execute', () => {
    it('should create a customer successfully', async () => {
      const dto = {
        email: 'test@example.com',
        fullName: 'John Doe',
        phone: '+57 300 123 4567',
        address: 'Calle 123 #45-67',
        city: 'Bogotá',
        postalCode: '110111',
      };

      // Email no existe (NotFoundError es esperado)
      findByEmailMock.mockResolvedValue(
        err(new NotFoundError('Customer not found')),
      );

      const savedCustomer = Customer.create({
        id: uuidv4(),
        email: dto.email.toLowerCase(),
        fullName: dto.fullName,
        phone: dto.phone,
        address: dto.address,
        city: dto.city,
        postalCode: dto.postalCode,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      if (!savedCustomer.ok) {
        fail('Failed to create test customer');
        return;
      }

      saveMock.mockResolvedValue(ok(savedCustomer.value));

      const result = await useCase.execute(dto);

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.email).toBe(dto.email.toLowerCase());
        expect(result.value.fullName).toBe(dto.fullName);
        expect(result.value.phone).toBe(dto.phone);
      }
      expect(findByEmailMock).toHaveBeenCalledWith(dto.email.toLowerCase());
      expect(saveMock).toHaveBeenCalled();
    });

    it('should return error if email already exists', async () => {
      const dto = {
        email: 'existing@example.com',
        fullName: 'John Doe',
      };

      const existingCustomer = Customer.create({
        id: uuidv4(),
        email: dto.email,
        fullName: 'Existing User',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      if (!existingCustomer.ok) {
        fail('Failed to create test customer');
        return;
      }

      // Email ya existe
      findByEmailMock.mockResolvedValue(ok(existingCustomer.value));

      const result = await useCase.execute(dto);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(ValidationError);
        expect(result.error.message).toContain('already exists');
      }
      expect(findByEmailMock).toHaveBeenCalledWith(dto.email.toLowerCase());
      expect(saveMock).not.toHaveBeenCalled();
    });

    it('should return error if email is invalid', async () => {
      const dto = {
        email: 'invalid-email',
        fullName: 'John Doe',
      };

      // Email no existe
      findByEmailMock.mockResolvedValue(
        err(new NotFoundError('Customer not found')),
      );

      const result = await useCase.execute(dto);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(ValidationError);
        expect(result.error.message).toContain('valid email');
      }
      expect(saveMock).not.toHaveBeenCalled();
    });

    it('should return error if fullName is too short', async () => {
      const dto = {
        email: 'test@example.com',
        fullName: 'Jo', // Menos de 3 caracteres
      };

      findByEmailMock.mockResolvedValue(
        err(new NotFoundError('Customer not found')),
      );

      const result = await useCase.execute(dto);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(ValidationError);
        expect(result.error.message).toContain('at least 3 characters');
      }
      expect(saveMock).not.toHaveBeenCalled();
    });

    it('should return error if repository save fails', async () => {
      const dto = {
        email: 'test@example.com',
        fullName: 'John Doe',
      };

      findByEmailMock.mockResolvedValue(
        err(new NotFoundError('Customer not found')),
      );

      saveMock.mockResolvedValue(err(new RepositoryError('Database error')));

      const result = await useCase.execute(dto);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(RepositoryError);
      }
      expect(saveMock).toHaveBeenCalled();
    });

    it('should handle optional fields correctly', async () => {
      const dto = {
        email: 'test@example.com',
        fullName: 'John Doe',
        // Sin campos opcionales
      };

      findByEmailMock.mockResolvedValue(
        err(new NotFoundError('Customer not found')),
      );

      const savedCustomer = Customer.create({
        id: uuidv4(),
        email: dto.email.toLowerCase(),
        fullName: dto.fullName,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      if (!savedCustomer.ok) {
        fail('Failed to create test customer');
        return;
      }

      saveMock.mockResolvedValue(ok(savedCustomer.value));

      const result = await useCase.execute(dto);

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.phone).toBeUndefined();
        expect(result.value.address).toBeUndefined();
      }
    });
  });
});
