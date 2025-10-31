import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { ListProductsUseCase } from '../../application/use-cases/list-products.usecase';
import { GetProductByIdUseCase } from '../../application/use-cases/get-product-by-id.usecase';
import { ListProductsQueryDto } from '../dto/list-products.query.dto';
import { ProductViewDto } from '../../application/dto/product.view';
import type { Result } from '../../../../shared/domain/result';
import type { UseCaseError } from '../../../../shared/domain/errors';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(
    private readonly listProducts: ListProductsUseCase,
    private readonly getProductById: GetProductByIdUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List products' })
  @ApiResponse({
    status: 200,
    description: 'List of products',
    type: () => [ProductViewDto],
  })
  @ApiResponse({
    status: 503,
    description: 'Service unavailable - Database connection error',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Validation error',
  })
  async list(
    @Query() query: ListProductsQueryDto,
  ): Promise<Result<ReadonlyArray<ProductViewDto>, UseCaseError>> {
    const params = {
      filters: {
        q: query.q,
        minPriceCents: query.minPriceCents,
        maxPriceCents: query.maxPriceCents,
        isActive: query.isActive,
      },
      pagination:
        query.offset !== undefined && query.limit !== undefined
          ? { offset: query.offset, limit: query.limit }
          : undefined,
      sort:
        query.sortField && query.sortDir
          ? { field: query.sortField, direction: query.sortDir }
          : undefined,
    } as const;
    return await this.listProducts.execute(params);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product by ID' })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Product details',
    type: () => ProductViewDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  @ApiResponse({
    status: 503,
    description: 'Service unavailable - Database connection error',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Validation error',
  })
  async byId(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<Result<ProductViewDto, UseCaseError>> {
    return await this.getProductById.execute(id);
  }
}
