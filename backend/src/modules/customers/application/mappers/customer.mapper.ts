import { Customer } from '../../domain/customer';
import { CustomerViewDto } from '../dto/customer.view';

export function mapCustomerToView(customer: Customer): CustomerViewDto {
  return {
    id: customer.id,
    email: customer.email,
    fullName: customer.fullName,
    phone: customer.phone,
    address: customer.address,
    city: customer.city,
    postalCode: customer.postalCode,
    createdAt: customer.createdAt.toISOString(),
    updatedAt: customer.updatedAt.toISOString(),
  };
}

