import { ListProductsUseCase } from './list-products.usecase';
import type { ProductsRepositoryPort } from '../../domain/ports/products-repository.port';
import { Product } from '../../domain/product';
import { ProductImage } from '../../domain/product-image';
import { ok } from '../../../../shared/domain/result';
import { RepositoryError } from '../../../../shared/domain/errors';
import { v4 as uuidv4 } from 'uuid';

describe('ListProductsUseCase', () => {
  let useCase: ListProductsUseCase;
  let mockRepository: jest.Mocked<ProductsRepositoryPort>;
  let findAllMock: jest.Mock;

  beforeEach(() => {
    findAllMock = jest.fn();
    const findByIdMock = jest.fn();
    mockRepository = {
      findAll: findAllMock,
      findById: findByIdMock,
    } as unknown as jest.Mocked<ProductsRepositoryPort>;
    useCase = new ListProductsUseCase(mockRepository);
  });

  const createProductImage = (
    productId: string,
    url: string,
    altText: string,
    sortOrder: number,
  ): ProductImage => {
    const result = ProductImage.create({
      id: uuidv4(),
      productId,
      url,
      altText,
      sortOrder,
      createdAt: new Date(),
    });
    if (!result.ok) throw new Error('Failed to create ProductImage');
    return result.value;
  };

  const createProduct = (
    name: string,
    description: string,
    priceCents: number,
    stockUnits: number,
    images: ProductImage[],
  ): Product => {
    const result = Product.create({
      id: uuidv4(),
      name,
      description,
      priceCents,
      stockUnits,
      isActive: true,
      images,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    if (!result.ok) throw new Error('Failed to create Product');
    return result.value;
  };

  it('should return mapped products when repository succeeds', async () => {
    const productId = uuidv4();
    const image = createProductImage(
      productId,
      'https://example.com/image.jpg',
      'Test image',
      0,
    );
    const product = createProduct(
      'Test Product',
      'Test Description',
      10000,
      5,
      [image],
    );

    findAllMock.mockResolvedValue(ok([product]));

    const params = { filters: {}, pagination: undefined, sort: undefined };
    const result = await useCase.execute(params);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toHaveLength(1);
      expect(result.value[0]).toMatchObject({
        id: product.id,
        name: 'Test Product',
        description: 'Test Description',
        priceCents: 10000,
        stockUnits: 5,
      });
      expect(result.value[0].images).toHaveLength(1);
    }
    expect(findAllMock).toHaveBeenCalledWith(params);
  });

  it('should return error when repository fails', async () => {
    const error = new RepositoryError('Database error');
    findAllMock.mockResolvedValue({ ok: false, error });

    const params = { filters: {}, pagination: undefined, sort: undefined };
    const result = await useCase.execute(params);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe(error);
    }
  });

  it('should handle empty product list', async () => {
    findAllMock.mockResolvedValue(ok([]));

    const params = { filters: {}, pagination: undefined, sort: undefined };
    const result = await useCase.execute(params);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toHaveLength(0);
    }
  });
});
