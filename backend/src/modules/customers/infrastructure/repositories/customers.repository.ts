import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CustomerEntity } from '../persistence/customer.entity';
import type { CustomersRepositoryPort } from '../../domain/ports/customers-repository.port';
import { err, ok, Result } from '../../../../shared/domain/result';
import {
  NotFoundError,
  RepositoryError,
} from '../../../../shared/domain/errors';
import { Customer } from '../../domain/customer';

@Injectable()
export class CustomersRepository implements CustomersRepositoryPort {
  constructor(
    @InjectRepository(CustomerEntity)
    private readonly customerRepo: Repository<CustomerEntity>,
  ) {}

  async save(customer: Customer): Promise<Result<Customer, RepositoryError>> {
    try {
      const entity = this.toEntity(customer);
      const saved = await this.customerRepo.save(entity);
      const domainResult = Customer.create({
        id: saved.id,
        email: saved.email,
        fullName: saved.fullName,
        phone: saved.phone ?? undefined,
        address: saved.address ?? undefined,
        city: saved.city ?? undefined,
        postalCode: saved.postalCode ?? undefined,
        createdAt: saved.createdAt,
        updatedAt: saved.updatedAt,
      });
      if (!domainResult.ok) {
        return err(
          new RepositoryError(
            `Failed to recreate domain entity: ${domainResult.error.message}`,
          ),
        );
      }
      return ok(domainResult.value);
    } catch (e) {
      return err(
        new RepositoryError(`save failed: ${String((e as Error).message)}`),
      );
    }
  }

  async findById(
    id: string,
  ): Promise<Result<Customer, NotFoundError | RepositoryError>> {
    try {
      const row = await this.customerRepo.findOne({ where: { id } });
      if (!row) {
        return err(new NotFoundError(`Customer with id ${id} not found`));
      }
      const domainResult = Customer.create({
        id: row.id,
        email: row.email,
        fullName: row.fullName,
        phone: row.phone ?? undefined,
        address: row.address ?? undefined,
        city: row.city ?? undefined,
        postalCode: row.postalCode ?? undefined,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      });
      if (!domainResult.ok) {
        return err(
          new RepositoryError(
            `Failed to create domain entity: ${domainResult.error.message}`,
          ),
        );
      }
      return ok(domainResult.value);
    } catch (e) {
      return err(
        new RepositoryError(`findById failed: ${String((e as Error).message)}`),
      );
    }
  }

  async findByEmail(
    email: string,
  ): Promise<Result<Customer, NotFoundError | RepositoryError>> {
    try {
      const row = await this.customerRepo.findOne({
        where: { email: email.trim().toLowerCase() },
      });
      if (!row) {
        return err(new NotFoundError(`Customer with email ${email} not found`));
      }
      const domainResult = Customer.create({
        id: row.id,
        email: row.email,
        fullName: row.fullName,
        phone: row.phone ?? undefined,
        address: row.address ?? undefined,
        city: row.city ?? undefined,
        postalCode: row.postalCode ?? undefined,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      });
      if (!domainResult.ok) {
        return err(
          new RepositoryError(
            `Failed to create domain entity: ${domainResult.error.message}`,
          ),
        );
      }
      return ok(domainResult.value);
    } catch (e) {
      return err(
        new RepositoryError(
          `findByEmail failed: ${String((e as Error).message)}`,
        ),
      );
    }
  }

  private toEntity(customer: Customer): CustomerEntity {
    const entity = new CustomerEntity();
    entity.id = customer.id;
    entity.email = customer.email.trim().toLowerCase();
    entity.fullName = customer.fullName.trim();
    entity.phone = customer.phone !== undefined ? customer.phone.trim() : null;
    entity.address =
      customer.address !== undefined ? customer.address.trim() : null;
    entity.city = customer.city !== undefined ? customer.city.trim() : null;
    entity.postalCode =
      customer.postalCode !== undefined ? customer.postalCode.trim() : null;
    entity.createdAt = customer.createdAt;
    entity.updatedAt = customer.updatedAt;
    return entity;
  }
}
