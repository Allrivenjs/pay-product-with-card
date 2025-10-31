import { ApiProperty } from '@nestjs/swagger';
import { ProductImageViewDto } from './product-image.view';

export class ProductViewDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  readonly id!: string;

  @ApiProperty({ example: 'Laptop HP Pavilion' })
  readonly name!: string;

  @ApiProperty({
    example: 'Laptop HP Pavilion 15.6" con procesador Intel Core i5',
  })
  readonly description!: string;

  @ApiProperty({ example: 8999000, description: 'Price in cents' })
  readonly priceCents!: number;

  @ApiProperty({ example: 15 })
  readonly stockUnits!: number;

  @ApiProperty({ type: [ProductImageViewDto] })
  readonly images!: ReadonlyArray<ProductImageViewDto>;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  readonly createdAt!: string;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  readonly updatedAt!: string;
}
