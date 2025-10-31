import { ok, Result } from '../../../shared/domain/result';
import { ValidationError } from '../../../shared/domain/errors';
import validator from 'validator';
import { validate as uuidValidate } from 'uuid';

export interface ProductImageProps {
  readonly id: string;
  readonly productId: string;
  readonly url: string;
  readonly altText: string;
  readonly sortOrder: number;
  readonly createdAt: Date;
}

const urlOptions = {
  require_protocol: true,
  protocols: ['http', 'https'] as const,
};

interface UrlOptions {
  readonly require_protocol: boolean;
  readonly protocols: ReadonlyArray<string>;
}

interface ValidatorAdapter {
  isURL: (value: string, options?: UrlOptions) => boolean;
}

const v: ValidatorAdapter = validator as unknown as ValidatorAdapter;

export class ProductImage {
  private constructor(private readonly props: ProductImageProps) {}

  static create(
    props: ProductImageProps,
  ): Result<ProductImage, ValidationError> {
    if (!uuidValidate(props.id)) {
      return {
        ok: false,
        error: new ValidationError('ProductImage.id must be a valid UUID'),
      };
    }
    if (!uuidValidate(props.productId)) {
      return {
        ok: false,
        error: new ValidationError(
          'ProductImage.productId must be a valid UUID',
        ),
      };
    }
    if (!v.isURL(props.url, urlOptions)) {
      return {
        ok: false,
        error: new ValidationError('ProductImage.url must be a valid URL'),
      };
    }
    if (props.altText.trim().length === 0) {
      return {
        ok: false,
        error: new ValidationError('ProductImage.altText must not be empty'),
      };
    }
    if (!Number.isInteger(props.sortOrder) || props.sortOrder < 0) {
      return {
        ok: false,
        error: new ValidationError(
          'ProductImage.sortOrder must be a non-negative integer',
        ),
      };
    }
    if (!(props.createdAt instanceof Date)) {
      return {
        ok: false,
        error: new ValidationError('ProductImage.createdAt must be a Date'),
      };
    }
    return ok(new ProductImage({ ...props }));
  }

  get id(): string {
    return this.props.id;
  }
  get productId(): string {
    return this.props.productId;
  }
  get url(): string {
    return this.props.url;
  }
  get altText(): string {
    return this.props.altText;
  }
  get sortOrder(): number {
    return this.props.sortOrder;
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }
}
