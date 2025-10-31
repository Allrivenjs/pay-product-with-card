import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductEntity } from './infrastructure/persistence/product.entity';
import { ProductImageEntity } from './infrastructure/persistence/product-image.entity';
import { ProductsRepository } from './infrastructure/repositories/products.repository';
import { ProductsController } from './infrastructure/controllers/products.controller';
import { ListProductsUseCase } from './application/use-cases/list-products.usecase';
import { GetProductByIdUseCase } from './application/use-cases/get-product-by-id.usecase';
import { ProductsSeeder } from './infrastructure/seed/products.seeder';

@Module({
  imports: [TypeOrmModule.forFeature([ProductEntity, ProductImageEntity])],
  controllers: [ProductsController],
  providers: [
    ProductsRepository,
    ProductsSeeder,
    { provide: 'ProductsRepositoryPort', useExisting: ProductsRepository },
    {
      provide: ListProductsUseCase,
      useFactory: (repo: ProductsRepository) => new ListProductsUseCase(repo),
      inject: [ProductsRepository],
    },
    {
      provide: GetProductByIdUseCase,
      useFactory: (repo: ProductsRepository) => new GetProductByIdUseCase(repo),
      inject: [ProductsRepository],
    },
  ],
})
export class ProductsModule {}
