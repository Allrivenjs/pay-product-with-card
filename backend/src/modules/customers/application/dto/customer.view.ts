import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CustomerViewDto {
  @ApiProperty({
    description: 'Customer unique identifier',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id!: string;

  @ApiProperty({
    description: 'Customer email address',
    example: 'customer@example.com',
  })
  email!: string;

  @ApiProperty({
    description: 'Customer full name',
    example: 'Juan Pérez',
  })
  fullName!: string;

  @ApiPropertyOptional({
    description: 'Customer phone number',
    example: '+57 300 123 4567',
  })
  phone?: string;

  @ApiPropertyOptional({
    description: 'Delivery address',
    example: 'Calle 123 #45-67',
  })
  address?: string;

  @ApiPropertyOptional({
    description: 'City',
    example: 'Bogotá',
  })
  city?: string;

  @ApiPropertyOptional({
    description: 'Postal code',
    example: '110111',
  })
  postalCode?: string;

  @ApiProperty({
    description: 'Customer creation timestamp',
    example: '2024-12-19T10:00:00Z',
  })
  createdAt!: string;

  @ApiProperty({
    description: 'Customer last update timestamp',
    example: '2024-12-19T10:00:00Z',
  })
  updatedAt!: string;
}

