import { err, ok, Result } from '../../../shared/domain/result';
import { ValidationError } from '../../../shared/domain/errors';
import { validate as uuidValidate } from 'uuid';
import { isEmail } from 'validator';

export interface CustomerProps {
  readonly id: string;
  readonly email: string;
  readonly fullName: string;
  readonly phone?: string;
  readonly address?: string;
  readonly city?: string;
  readonly postalCode?: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export class Customer {
  private constructor(private readonly props: CustomerProps) {}

  static create(props: CustomerProps): Result<Customer, ValidationError> {
    if (!uuidValidate(props.id)) {
      return err(new ValidationError('Customer.id must be a valid UUID'));
    }
    if (!props.email || !isEmail(props.email.trim())) {
      return err(new ValidationError('Customer.email must be a valid email'));
    }
    if (!props.fullName || props.fullName.trim().length < 3) {
      return err(
        new ValidationError(
          'Customer.fullName must have at least 3 characters',
        ),
      );
    }
    if (props.phone !== undefined && props.phone !== null) {
      const trimmedPhone = props.phone.trim();
      if (trimmedPhone.length === 0) {
        return err(
          new ValidationError(
            'Customer.phone must not be empty if provided',
          ),
        );
      }
      // Validación básica de teléfono (puede mejorarse)
      if (trimmedPhone.length < 7 || trimmedPhone.length > 20) {
        return err(
          new ValidationError(
            'Customer.phone must be between 7 and 20 characters',
          ),
        );
      }
    }
    if (props.address !== undefined && props.address !== null) {
      const trimmedAddress = props.address.trim();
      if (trimmedAddress.length > 0 && trimmedAddress.length < 5) {
        return err(
          new ValidationError(
            'Customer.address must have at least 5 characters if provided',
          ),
        );
      }
    }
    if (props.city !== undefined && props.city !== null) {
      const trimmedCity = props.city.trim();
      if (trimmedCity.length > 0 && trimmedCity.length < 2) {
        return err(
          new ValidationError(
            'Customer.city must have at least 2 characters if provided',
          ),
        );
      }
    }
    if (props.postalCode !== undefined && props.postalCode !== null) {
      const trimmedPostalCode = props.postalCode.trim();
      if (trimmedPostalCode.length > 0 && trimmedPostalCode.length < 3) {
        return err(
          new ValidationError(
            'Customer.postalCode must have at least 3 characters if provided',
          ),
        );
      }
    }
    if (!(props.createdAt instanceof Date)) {
      return err(new ValidationError('Customer.createdAt must be a Date'));
    }
    if (!(props.updatedAt instanceof Date)) {
      return err(new ValidationError('Customer.updatedAt must be a Date'));
    }
    return ok(new Customer({ ...props }));
  }

  get id(): string {
    return this.props.id;
  }

  get email(): string {
    return this.props.email;
  }

  get fullName(): string {
    return this.props.fullName;
  }

  get phone(): string | undefined {
    return this.props.phone;
  }

  get address(): string | undefined {
    return this.props.address;
  }

  get city(): string | undefined {
    return this.props.city;
  }

  get postalCode(): string | undefined {
    return this.props.postalCode;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }
}

