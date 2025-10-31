import { GetProductByIdUseCase } from './get-product-by-id.usecase';
import type { ProductsRepositoryPort } from '../../domain/ports/products-repository.port';
import { Product } from '../../domain/product';
import { ProductImage } from '../../domain/product-image';
import { ok } from '../../../../shared/domain/result';
import { NotFoundError, ValidationError } from '../../../../shared/domain/errors';
import { v4 as uuidv4 } from 'uuid';

describe('GetProductByIdUseCase', () => {
  let useCase: GetProductByIdUseCase;
  let mockRepository: jest.Mocked<ProductsRepositoryPort>;

  beforeEach(() => {
    mockRepository = {
      findAll: jest.fn(),
      findById: jest.fn(),
    } as unknown as jest.Mocked<ProductsRepositoryPort>;
    useCase = new GetProductByIdUseCase(mockRepository);
  });

  function createProductImage(
    productId: string,
    url: string,
    altText: string,
    sortOrder: number,
  ): ProductImage {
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
  }

  function createProduct(
    name: string,
    description: string,
    priceCents: number,
    stockUnits: number,
    images: ProductImage[],
  ): Product {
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
  }

  it('should return mapped product when repository succeeds', async () => {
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

    mockRepository.findById.mockResolvedValue(ok(product));

    const result = await useCase.execute(productId);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toMatchObject({
        id: product.id,
        name: 'Test Product',
        description: 'Test Description',
        priceCents: 10000,
        stockUnits: 5,
      });
      expect(result.value.images).toHaveLength(1);
    }
    expect(mockRepository.findById).toHaveBeenCalledWith(productId);
  });

  it('should return ValidationError when id is not a valid UUID', async () => {
    const result = await useCase.execute('invalid-uuid');

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(ValidationError);
      expect(result.error.message).toBe('id must be a valid UUID');
    }
    expect(mockRepository.findById).not.toHaveBeenCalled();
  });

  it('should return error when repository fails', async () => {
    const productId = uuidv4();
    const error = new NotFoundError('Product not found');
    mockRepository.findById.mockResolvedValue({ ok: false, error });

    const result = await useCase.execute(productId);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe(error);
    }
  });
});
