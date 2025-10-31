import type { ProductsRepositoryPort } from '../../domain/ports/products-repository.port';
import type { Result } from '../../../../shared/domain/result';
import { andThen, ok } from '../../../../shared/domain/result';
import type { UseCaseError } from '../../../../shared/domain/errors';
import { mapProductToView } from '../mappers/product.mapper';
import type { ProductViewDto } from '../dto/product.view';
import { validate as uuidValidate } from 'uuid';
import { ValidationError } from '../../../../shared/domain/errors';

export class GetProductByIdUseCase {
  constructor(private readonly productsRepository: ProductsRepositoryPort) {}

  async execute(id: string): Promise<Result<ProductViewDto, UseCaseError>> {
    if (!uuidValidate(id)) {
      return {
        ok: false,
        error: new ValidationError('id must be a valid UUID'),
      };
    }
    const domainResult = await this.productsRepository.findById(id);
    return andThen(domainResult, (product) => ok(mapProductToView(product)));
  }
}
