import { Result } from '../../../../shared/domain/result';
import {
  NotFoundError,
  RepositoryError,
} from '../../../../shared/domain/errors';
import { Product } from '../product';

export interface ListProductsFilters {
  readonly q?: string;
  readonly minPriceCents?: number;
  readonly maxPriceCents?: number;
  readonly isActive?: boolean;
}

export interface Pagination {
  readonly offset: number;
  readonly limit: number;
}

export interface SortOption {
  readonly field: 'name' | 'priceCents' | 'createdAt';
  readonly direction: 'asc' | 'desc';
}

export interface ListProductsParams {
  readonly filters?: ListProductsFilters;
  readonly pagination?: Pagination;
  readonly sort?: SortOption;
}

export interface ProductsRepositoryPort {
  findAll(
    params: ListProductsParams,
  ): Promise<Result<ReadonlyArray<Product>, RepositoryError>>;

  findById(
    id: string,
  ): Promise<Result<Product, NotFoundError | RepositoryError>>;
}
