import { err, ok, Result } from '../../../shared/domain/result';
import { ValidationError } from '../../../shared/domain/errors';
import { validate as uuidValidate } from 'uuid';
import { ProductImage } from './product-image';

export interface ProductProps {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly priceCents: number;
  readonly stockUnits: number;
  readonly isActive: boolean;
  readonly images: ReadonlyArray<ProductImage>;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

function isUuidLike(value: string): boolean {
  return uuidValidate(value);
}

export class Product {
  private constructor(private readonly props: ProductProps) {}

  static create(props: ProductProps): Result<Product, ValidationError> {
    if (!isUuidLike(props.id)) {
      return err(new ValidationError('Product.id must be a valid UUID'));
    }
    if (props.name.trim().length < 3) {
      return err(
        new ValidationError('Product.name must have at least 3 characters'),
      );
    }
    if (props.description.trim().length < 1) {
      return err(new ValidationError('Product.description must not be empty'));
    }
    if (!Number.isInteger(props.priceCents) || props.priceCents < 0) {
      return err(
        new ValidationError(
          'Product.priceCents must be a non-negative integer',
        ),
      );
    }
    if (!Number.isInteger(props.stockUnits) || props.stockUnits < 0) {
      return err(
        new ValidationError(
          'Product.stockUnits must be a non-negative integer',
        ),
      );
    }
    if (!Array.isArray(props.images)) {
      return err(new ValidationError('Product.images must be an array'));
    }
    if (!(props.createdAt instanceof Date)) {
      return err(new ValidationError('Product.createdAt must be a Date'));
    }
    if (!(props.updatedAt instanceof Date)) {
      return err(new ValidationError('Product.updatedAt must be a Date'));
    }
    return ok(new Product({ ...props }));
  }

  get id(): string {
    return this.props.id;
  }
  get name(): string {
    return this.props.name;
  }
  get description(): string {
    return this.props.description;
  }
  get priceCents(): number {
    return this.props.priceCents;
  }
  get stockUnits(): number {
    return this.props.stockUnits;
  }
  get isActive(): boolean {
    return this.props.isActive;
  }
  get images(): ReadonlyArray<ProductImage> {
    return this.props.images;
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }
  get updatedAt(): Date {
    return this.props.updatedAt;
  }
}
