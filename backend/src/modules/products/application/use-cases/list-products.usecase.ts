import type {
  ProductsRepositoryPort,
  ListProductsParams,
} from '../../domain/ports/products-repository.port';
import type { Result } from '../../../../shared/domain/result';
import { andThen, ok } from '../../../../shared/domain/result';
import type { UseCaseError } from '../../../../shared/domain/errors';
import { mapProductsToView } from '../mappers/product.mapper';
import type { ProductViewDto } from '../dto/product.view';

export class ListProductsUseCase {
  constructor(private readonly productsRepository: ProductsRepositoryPort) {}

  async execute(
    params: ListProductsParams,
  ): Promise<Result<ReadonlyArray<ProductViewDto>, UseCaseError>> {
    const domainResult = await this.productsRepository.findAll(params);
    return andThen(domainResult, (products) => ok(mapProductsToView(products)));
  }
}
