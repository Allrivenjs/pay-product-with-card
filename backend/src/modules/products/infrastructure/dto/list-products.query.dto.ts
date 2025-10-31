import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ListProductsQueryDto {
  @ApiProperty({ required: false, example: 'laptop' })
  @IsOptional()
  @IsString()
  readonly q?: string;

  @ApiProperty({
    required: false,
    example: 1000,
    description: 'Minimum price in cents',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    value !== undefined ? Number(value) : undefined,
  )
  @IsInt()
  @Min(0)
  readonly minPriceCents?: number;

  @ApiProperty({
    required: false,
    example: 100000,
    description: 'Maximum price in cents',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    value !== undefined ? Number(value) : undefined,
  )
  @IsInt()
  @Min(0)
  readonly maxPriceCents?: number;

  @ApiProperty({ required: false, example: true })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => {
    if (typeof value === 'string') {
      if (value === 'true') return true;
      if (value === 'false') return false;
    }
    if (typeof value === 'boolean') return value;
    return value;
  })
  @IsBoolean()
  readonly isActive?: boolean;

  @ApiProperty({
    required: false,
    example: 0,
    description: 'Pagination offset',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    value !== undefined ? Number(value) : undefined,
  )
  @IsInt()
  @Min(0)
  readonly offset?: number;

  @ApiProperty({
    required: false,
    example: 20,
    description: 'Pagination limit',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    value !== undefined ? Number(value) : undefined,
  )
  @IsInt()
  @IsPositive()
  readonly limit?: number;

  @ApiProperty({
    required: false,
    enum: ['name', 'priceCents', 'createdAt'],
    example: 'name',
  })
  @IsOptional()
  @IsIn(['name', 'priceCents', 'createdAt'])
  readonly sortField?: 'name' | 'priceCents' | 'createdAt';

  @ApiProperty({ required: false, enum: ['asc', 'desc'], example: 'asc' })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  readonly sortDir?: 'asc' | 'desc';
}
