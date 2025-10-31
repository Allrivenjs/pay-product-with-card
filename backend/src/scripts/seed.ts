import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { ProductsSeeder } from '../modules/products/infrastructure/seed/products.seeder';

async function runSeed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const productsSeeder = app.get(ProductsSeeder);
    await productsSeeder.seed();
    console.log('✅ Seeding completed successfully');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

runSeed().catch((error) => {
  console.error('❌ Seeding failed:', error);
  process.exit(1);
});
