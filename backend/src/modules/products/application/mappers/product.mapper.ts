import type { Product } from '../../domain/product';
import type { ProductImage } from '../../domain/product-image';
import type { ProductViewDto } from '../dto/product.view';
import type { ProductImageViewDto } from '../dto/product-image.view';

function mapImage(image: ProductImage): ProductImageViewDto {
  return {
    id: image.id,
    url: image.url,
    altText: image.altText,
    sortOrder: image.sortOrder,
  };
}

export function mapProductToView(product: Product): ProductViewDto {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    priceCents: product.priceCents,
    stockUnits: product.stockUnits,
    images: product.images
      .map(mapImage)
      .sort((a, b) => a.sortOrder - b.sortOrder),
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

export function mapProductsToView(
  products: ReadonlyArray<Product>,
): ReadonlyArray<ProductViewDto> {
  return products.map(mapProductToView);
}
