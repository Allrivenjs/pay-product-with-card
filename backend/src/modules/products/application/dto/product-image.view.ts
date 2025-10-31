import { ApiProperty } from '@nestjs/swagger';

export class ProductImageViewDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  readonly id!: string;

  @ApiProperty({ example: 'https://example.com/image.jpg' })
  readonly url!: string;

  @ApiProperty({ example: 'Product image description' })
  readonly altText!: string;

  @ApiProperty({ example: 0 })
  readonly sortOrder!: number;
}
