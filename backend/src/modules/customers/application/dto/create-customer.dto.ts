import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateCustomerDto {
  @ApiProperty({
    description: 'Customer email address',
    example: 'customer@example.com',
  })
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email!: string;

  @ApiProperty({
    description: 'Customer full name',
    example: 'Juan Pérez',
    minLength: 3,
  })
  @IsString({ message: 'Full name must be a string' })
  @IsNotEmpty({ message: 'Full name is required' })
  @MinLength(3, { message: 'Full name must have at least 3 characters' })
  fullName!: string;

  @ApiPropertyOptional({
    description: 'Customer phone number',
    example: '+57 300 123 4567',
    minLength: 7,
    maxLength: 20,
  })
  @IsOptional()
  @IsString({ message: 'Phone must be a string' })
  phone?: string;

  @ApiPropertyOptional({
    description: 'Delivery address',
    example: 'Calle 123 #45-67',
    minLength: 5,
  })
  @IsOptional()
  @IsString({ message: 'Address must be a string' })
  address?: string;

  @ApiPropertyOptional({
    description: 'City',
    example: 'Bogotá',
    minLength: 2,
  })
  @IsOptional()
  @IsString({ message: 'City must be a string' })
  city?: string;

  @ApiPropertyOptional({
    description: 'Postal code',
    example: '110111',
    minLength: 3,
  })
  @IsOptional()
  @IsString({ message: 'Postal code must be a string' })
  postalCode?: string;
}

