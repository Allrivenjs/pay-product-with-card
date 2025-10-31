import { Test, TestingModule } from '@nestjs/testing';
import { CustomersController } from './customers.controller';
import { CreateCustomerUseCase } from '../../application/use-cases/create-customer.usecase';
import { GetCustomerByIdUseCase } from '../../application/use-cases/get-customer-by-id.usecase';
import { FindCustomerByEmailUseCase } from '../../application/use-cases/find-customer-by-email.usecase';
import { CustomerViewDto } from '../../application/dto/customer.view';
import { ok, err } from '../../../../shared/domain/result';
import {
  NotFoundError,
  RepositoryError,
  ValidationError,
} from '../../../../shared/domain/errors';
import { v4 as uuidv4 } from 'uuid';
import { isOk } from '../../../../shared/domain/result';

describe('CustomersController', () => {
  let controller: CustomersController;
  let createCustomerUseCase: jest.Mocked<CreateCustomerUseCase>;
  let getCustomerByIdUseCase: jest.Mocked<GetCustomerByIdUseCase>;
  let findCustomerByEmailUseCase: jest.Mocked<FindCustomerByEmailUseCase>;
  let createExecuteMock: jest.Mock;
  let getByIdExecuteMock: jest.Mock;
  let findByEmailExecuteMock: jest.Mock;

  beforeEach(async () => {
    createExecuteMock = jest.fn();
    getByIdExecuteMock = jest.fn();
    findByEmailExecuteMock = jest.fn();

    createCustomerUseCase = {
      execute: createExecuteMock,
    } as unknown as jest.Mocked<CreateCustomerUseCase>;

    getCustomerByIdUseCase = {
      execute: getByIdExecuteMock,
    } as unknown as jest.Mocked<GetCustomerByIdUseCase>;

    findCustomerByEmailUseCase = {
      execute: findByEmailExecuteMock,
    } as unknown as jest.Mocked<FindCustomerByEmailUseCase>;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CustomersController],
      providers: [
        {
          provide: CreateCustomerUseCase,
          useValue: createCustomerUseCase,
        },
        {
          provide: GetCustomerByIdUseCase,
          useValue: getCustomerByIdUseCase,
        },
        {
          provide: FindCustomerByEmailUseCase,
          useValue: findCustomerByEmailUseCase,
        },
      ],
    }).compile();

    controller = module.get<CustomersController>(CustomersController);
  });

  describe('create', () => {
    it('should return Result with customer when use case succeeds', async () => {
      const customer: CustomerViewDto = {
        id: uuidv4(),
        email: 'test@example.com',
        fullName: 'John Doe',
        phone: '+57 300 123 4567',
        address: 'Calle 123 #45-67',
        city: 'Bogotá',
        postalCode: '110111',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      createExecuteMock.mockResolvedValue(ok(customer));

      const dto = {
        email: 'test@example.com',
        fullName: 'John Doe',
        phone: '+57 300 123 4567',
        address: 'Calle 123 #45-67',
        city: 'Bogotá',
        postalCode: '110111',
      };

      const result = await controller.create(dto);

      expect(isOk(result)).toBe(true);
      if (isOk(result)) {
        expect(result.value).toEqual(customer);
      }
      expect(createExecuteMock).toHaveBeenCalledWith(dto);
    });

    it('should return Result with error when validation fails', async () => {
      const error = new ValidationError('Email already exists');
      createExecuteMock.mockResolvedValue(err(error));

      const dto = {
        email: 'existing@example.com',
        fullName: 'John Doe',
      };

      const result = await controller.create(dto);

      expect(isOk(result)).toBe(false);
      if (!isOk(result)) {
        expect(result.error).toBeInstanceOf(ValidationError);
      }
    });

    it('should return Result with error when repository fails', async () => {
      const error = new RepositoryError('Database error');
      createExecuteMock.mockResolvedValue(err(error));

      const dto = {
        email: 'test@example.com',
        fullName: 'John Doe',
      };

      const result = await controller.create(dto);

      expect(isOk(result)).toBe(false);
      if (!isOk(result)) {
        expect(result.error).toBeInstanceOf(RepositoryError);
      }
    });
  });

  describe('byId', () => {
    it('should return Result with customer when use case succeeds', async () => {
      const customer: CustomerViewDto = {
        id: uuidv4(),
        email: 'test@example.com',
        fullName: 'John Doe',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const customerId = customer.id;
      getByIdExecuteMock.mockResolvedValue(ok(customer));

      const result = await controller.byId(customerId);

      expect(isOk(result)).toBe(true);
      if (isOk(result)) {
        expect(result.value).toEqual(customer);
      }
      expect(getByIdExecuteMock).toHaveBeenCalledWith(customerId);
    });

    it('should return Result with NotFoundError when customer not found', async () => {
      const customerId = uuidv4();
      const error = new NotFoundError('Customer not found');
      getByIdExecuteMock.mockResolvedValue(err(error));

      const result = await controller.byId(customerId);

      expect(isOk(result)).toBe(false);
      if (!isOk(result)) {
        expect(result.error).toBeInstanceOf(NotFoundError);
        expect(result.error.message).toBe('Customer not found');
      }
    });

    it('should return Result with RepositoryError on database errors', async () => {
      const customerId = uuidv4();
      const error = new RepositoryError('Database error');
      getByIdExecuteMock.mockResolvedValue(err(error));

      const result = await controller.byId(customerId);

      expect(isOk(result)).toBe(false);
      if (!isOk(result)) {
        expect(result.error).toBeInstanceOf(RepositoryError);
      }
    });
  });

  describe('byEmail', () => {
    it('should return Result with customer when use case succeeds', async () => {
      const customer: CustomerViewDto = {
        id: uuidv4(),
        email: 'test@example.com',
        fullName: 'John Doe',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const email = 'test@example.com';
      findByEmailExecuteMock.mockResolvedValue(ok(customer));

      const result = await controller.byEmail(email);

      expect(isOk(result)).toBe(true);
      if (isOk(result)) {
        expect(result.value).toEqual(customer);
      }
      expect(findByEmailExecuteMock).toHaveBeenCalledWith(email);
    });

    it('should return Result with NotFoundError when customer not found', async () => {
      const email = 'notfound@example.com';
      const error = new NotFoundError('Customer not found');
      findByEmailExecuteMock.mockResolvedValue(err(error));

      const result = await controller.byEmail(email);

      expect(isOk(result)).toBe(false);
      if (!isOk(result)) {
        expect(result.error).toBeInstanceOf(NotFoundError);
      }
    });

    it('should return Result with ValidationError when email is invalid', async () => {
      const email = 'invalid-email';
      const error = new ValidationError('Email must be a valid email address');
      findByEmailExecuteMock.mockResolvedValue(err(error));

      const result = await controller.byEmail(email);

      expect(isOk(result)).toBe(false);
      if (!isOk(result)) {
        expect(result.error).toBeInstanceOf(ValidationError);
      }
    });

    it('should return Result with RepositoryError on database errors', async () => {
      const email = 'test@example.com';
      const error = new RepositoryError('Database error');
      findByEmailExecuteMock.mockResolvedValue(err(error));

      const result = await controller.byEmail(email);

      expect(isOk(result)).toBe(false);
      if (!isOk(result)) {
        expect(result.error).toBeInstanceOf(RepositoryError);
      }
    });
  });
});
