import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Body,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { CreateCustomerUseCase } from '../../application/use-cases/create-customer.usecase';
import { GetCustomerByIdUseCase } from '../../application/use-cases/get-customer-by-id.usecase';
import { FindCustomerByEmailUseCase } from '../../application/use-cases/find-customer-by-email.usecase';
import { CreateCustomerDto } from '../../application/dto/create-customer.dto';
import { CustomerViewDto } from '../../application/dto/customer.view';
import type { Result } from '../../../../shared/domain/result';
import type { UseCaseError } from '../../../../shared/domain/errors';

@ApiTags('customers')
@Controller('customers')
export class CustomersController {
  constructor(
    private readonly createCustomer: CreateCustomerUseCase,
    private readonly getCustomerById: GetCustomerByIdUseCase,
    private readonly findCustomerByEmail: FindCustomerByEmailUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new customer' })
  @ApiResponse({
    status: 201,
    description: 'Customer created successfully',
    type: () => CustomerViewDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Validation error',
  })
  @ApiResponse({
    status: 503,
    description: 'Service unavailable - Database connection error',
  })
  async create(
    @Body() dto: CreateCustomerDto,
  ): Promise<Result<CustomerViewDto, UseCaseError>> {
    return await this.createCustomer.execute(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get customer by ID' })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Customer details',
    type: () => CustomerViewDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Customer not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Validation error',
  })
  @ApiResponse({
    status: 503,
    description: 'Service unavailable - Database connection error',
  })
  async byId(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<Result<CustomerViewDto, UseCaseError>> {
    return await this.getCustomerById.execute(id);
  }

  @Get('email/:email')
  @ApiOperation({ summary: 'Find customer by email' })
  @ApiParam({
    name: 'email',
    type: 'string',
    example: 'customer@example.com',
  })
  @ApiResponse({
    status: 200,
    description: 'Customer details',
    type: () => CustomerViewDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Customer not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Validation error',
  })
  @ApiResponse({
    status: 503,
    description: 'Service unavailable - Database connection error',
  })
  async byEmail(
    @Param('email') email: string,
  ): Promise<Result<CustomerViewDto, UseCaseError>> {
    return await this.findCustomerByEmail.execute(email);
  }
}
