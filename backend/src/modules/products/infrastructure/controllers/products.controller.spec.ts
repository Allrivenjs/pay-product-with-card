import { Test, TestingModule } from '@nestjs/testing';
import { ProductsController } from './products.controller';
import { ListProductsUseCase } from '../../application/use-cases/list-products.usecase';
import { GetProductByIdUseCase } from '../../application/use-cases/get-product-by-id.usecase';
import { ProductViewDto } from '../../application/dto/product.view';
import { ok, err } from '../../../../shared/domain/result';
import {
  NotFoundError,
  RepositoryError,
} from '../../../../shared/domain/errors';
import { v4 as uuidv4 } from 'uuid';
import { isOk } from '../../../../shared/domain/result';

describe('ProductsController', () => {
  let controller: ProductsController;
  let listProductsUseCase: jest.Mocked<ListProductsUseCase>;
  let getProductByIdUseCase: jest.Mocked<GetProductByIdUseCase>;
  let listExecuteMock: jest.Mock;
  let getByIdExecuteMock: jest.Mock;

  beforeEach(async () => {
    listExecuteMock = jest.fn();
    getByIdExecuteMock = jest.fn();
    listProductsUseCase = {
      execute: listExecuteMock,
    } as unknown as jest.Mocked<ListProductsUseCase>;

    getProductByIdUseCase = {
      execute: getByIdExecuteMock,
    } as unknown as jest.Mocked<GetProductByIdUseCase>;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        {
          provide: ListProductsUseCase,
          useValue: listProductsUseCase,
        },
        {
          provide: GetProductByIdUseCase,
          useValue: getProductByIdUseCase,
        },
      ],
    }).compile();

    controller = module.get<ProductsController>(ProductsController);
  });

  describe('list', () => {
    it('should return Result with products array when use case succeeds', async () => {
      const products: ProductViewDto[] = [
        {
          id: uuidv4(),
          name: 'Test Product',
          description: 'Test Description',
          priceCents: 10000,
          stockUnits: 5,
          images: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      listExecuteMock.mockResolvedValue(ok(products));

      const query = {};
      const result = await controller.list(query);

      expect(isOk(result)).toBe(true);
      if (isOk(result)) {
        expect(result.value).toEqual(products);
      }
      expect(listExecuteMock).toHaveBeenCalled();
    });

    it('should return Result with error when use case fails', async () => {
      const error = new RepositoryError('Database error');
      listExecuteMock.mockResolvedValue(err(error));

      const query = {};
      const result = await controller.list(query);

      expect(isOk(result)).toBe(false);
      if (!isOk(result)) {
        expect(result.error).toBeInstanceOf(RepositoryError);
      }
    });

    it('should pass query parameters correctly to use case', async () => {
      listExecuteMock.mockResolvedValue(ok([]));

      const query = {
        q: 'láptop',
        minPriceCents: 1000,
        maxPriceCents: 50000,
        isActive: true,
        offset: 0,
        limit: 20,
        sortField: 'name' as const,
        sortDir: 'asc' as const,
      };
      await controller.list(query);

      expect(listExecuteMock).toHaveBeenCalledWith({
        filters: {
          q: 'láptop',
          minPriceCents: 1000,
          maxPriceCents: 50000,
          isActive: true,
        },
        pagination: {
          offset: 0,
          limit: 20,
        },
        sort: {
          field: 'name',
          direction: 'asc',
        },
      });
    });
  });

  describe('byId', () => {
    it('should return Result with product when use case succeeds', async () => {
      const product: ProductViewDto = {
        id: uuidv4(),
        name: 'Test Product',
        description: 'Test Description',
        priceCents: 10000,
        stockUnits: 5,
        images: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const productId = product.id;
      getByIdExecuteMock.mockResolvedValue(ok(product));

      const result = await controller.byId(productId);

      expect(isOk(result)).toBe(true);
      if (isOk(result)) {
        expect(result.value).toEqual(product);
      }
      expect(getByIdExecuteMock).toHaveBeenCalledWith(productId);
    });

    it('should return Result with NotFoundError when product not found', async () => {
      const productId = uuidv4();
      const error = new NotFoundError('Product not found');
      getByIdExecuteMock.mockResolvedValue(err(error));

      const result = await controller.byId(productId);

      expect(isOk(result)).toBe(false);
      if (!isOk(result)) {
        expect(result.error).toBeInstanceOf(NotFoundError);
        expect(result.error.message).toBe('Product not found');
      }
    });

    it('should return Result with RepositoryError on database errors', async () => {
      const productId = uuidv4();
      const error = new RepositoryError('Database error');
      getByIdExecuteMock.mockResolvedValue(err(error));

      const result = await controller.byId(productId);

      expect(isOk(result)).toBe(false);
      if (!isOk(result)) {
        expect(result.error).toBeInstanceOf(RepositoryError);
      }
    });
  });
});
