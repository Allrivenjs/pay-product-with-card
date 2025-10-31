import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { ProductEntity } from '../persistence/product.entity';
import { ProductImageEntity } from '../persistence/product-image.entity';
import type {
  ListProductsParams,
  ProductsRepositoryPort,
} from '../../domain/ports/products-repository.port';
import { err, ok, Result } from '../../../../shared/domain/result';
import {
  NotFoundError,
  RepositoryError,
} from '../../../../shared/domain/errors';
import { Product } from '../../domain/product';
import { ProductImage } from '../../domain/product-image';

@Injectable()
export class ProductsRepository implements ProductsRepositoryPort {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productRepo: Repository<ProductEntity>,
    @InjectRepository(ProductImageEntity)
    private readonly imageRepo: Repository<ProductImageEntity>,
  ) {}

  private applyListFilters(
    qb: SelectQueryBuilder<ProductEntity>,
    params: ListProductsParams,
  ): void {
    const { filters, sort, pagination } = params;
    if (filters?.q) {
      qb.andWhere('(product.name ILIKE :q OR product.description ILIKE :q)', {
        q: `%${filters.q}%`,
      });
    }
    if (filters?.isActive !== undefined) {
      qb.andWhere('product.isActive = :isActive', {
        isActive: filters.isActive,
      });
    }
    if (filters?.minPriceCents !== undefined) {
      qb.andWhere('product.priceCents >= :minPrice', {
        minPrice: filters.minPriceCents,
      });
    }
    if (filters?.maxPriceCents !== undefined) {
      qb.andWhere('product.priceCents <= :maxPrice', {
        maxPrice: filters.maxPriceCents,
      });
    }
    qb.leftJoinAndSelect('product.images', 'image');
    qb.orderBy('image.sortOrder', 'ASC');
    if (sort) {
      qb.addOrderBy(
        `product.${sort.field}`,
        sort.direction.toUpperCase() as 'ASC' | 'DESC',
      );
    }
    if (pagination) {
      qb.skip(pagination.offset).take(pagination.limit);
    }
  }

  async findAll(
    params: ListProductsParams,
  ): Promise<Result<ReadonlyArray<Product>, RepositoryError>> {
    try {
      const qb = this.productRepo.createQueryBuilder('product');
      this.applyListFilters(qb, params);
      const rows = await qb.getMany();
      const domain: Product[] = [];
      for (const row of rows) {
        const imgDomain: ProductImage[] = [];
        for (const img of row.images ?? []) {
          const imgRes = ProductImage.create({
            id: img.id,
            productId: img.productId,
            url: img.url,
            altText: img.altText,
            sortOrder: img.sortOrder,
            createdAt: img.createdAt,
          });
          if (!imgRes.ok) return err(new RepositoryError(imgRes.error.message));
          imgDomain.push(imgRes.value);
        }
        const prodRes = Product.create({
          id: row.id,
          name: row.name,
          description: row.description,
          priceCents: row.priceCents,
          stockUnits: row.stockUnits,
          isActive: row.isActive,
          images: imgDomain,
          createdAt: row.createdAt,
          updatedAt: row.updatedAt,
        });
        if (!prodRes.ok) return err(new RepositoryError(prodRes.error.message));
        domain.push(prodRes.value);
      }
      return ok(domain);
    } catch (e) {
      return err(
        new RepositoryError(`findAll failed: ${String((e as Error).message)}`),
      );
    }
  }

  async findById(
    id: string,
  ): Promise<Result<Product, NotFoundError | RepositoryError>> {
    try {
      const row = await this.productRepo.findOne({
        where: { id },
        relations: { images: true },
        order: { images: { sortOrder: 'ASC' } },
      });
      if (!row) return err(new NotFoundError('Product not found'));
      const imgDomain: ProductImage[] = [];
      for (const img of row.images ?? []) {
        const imgRes = ProductImage.create({
          id: img.id,
          productId: img.productId,
          url: img.url,
          altText: img.altText,
          sortOrder: img.sortOrder,
          createdAt: img.createdAt,
        });
        if (!imgRes.ok) return err(new RepositoryError(imgRes.error.message));
        imgDomain.push(imgRes.value);
      }
      const prodRes = Product.create({
        id: row.id,
        name: row.name,
        description: row.description,
        priceCents: row.priceCents,
        stockUnits: row.stockUnits,
        isActive: row.isActive,
        images: imgDomain,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      });
      if (!prodRes.ok) return err(new RepositoryError(prodRes.error.message));
      return ok(prodRes.value);
    } catch (e) {
      return err(
        new RepositoryError(`findById failed: ${String((e as Error).message)}`),
      );
    }
  }
}
