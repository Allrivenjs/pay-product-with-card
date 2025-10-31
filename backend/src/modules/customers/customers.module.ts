import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerEntity } from './infrastructure/persistence/customer.entity';
import { CustomersRepository } from './infrastructure/repositories/customers.repository';
import { CustomersController } from './infrastructure/controllers/customers.controller';
import { CreateCustomerUseCase } from './application/use-cases/create-customer.usecase';
import { GetCustomerByIdUseCase } from './application/use-cases/get-customer-by-id.usecase';
import { FindCustomerByEmailUseCase } from './application/use-cases/find-customer-by-email.usecase';

@Module({
  imports: [TypeOrmModule.forFeature([CustomerEntity])],
  controllers: [CustomersController],
  providers: [
    CustomersRepository,
    {
      provide: 'CustomersRepositoryPort',
      useExisting: CustomersRepository,
    },
    {
      provide: CreateCustomerUseCase,
      useFactory: (repo: CustomersRepository) =>
        new CreateCustomerUseCase(repo),
      inject: [CustomersRepository],
    },
    {
      provide: GetCustomerByIdUseCase,
      useFactory: (repo: CustomersRepository) =>
        new GetCustomerByIdUseCase(repo),
      inject: [CustomersRepository],
    },
    {
      provide: FindCustomerByEmailUseCase,
      useFactory: (repo: CustomersRepository) =>
        new FindCustomerByEmailUseCase(repo),
      inject: [CustomersRepository],
    },
  ],
  exports: [CustomersRepository],
})
export class CustomersModule {}

