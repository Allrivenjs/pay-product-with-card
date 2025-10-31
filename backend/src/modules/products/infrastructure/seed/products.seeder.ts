import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductEntity } from '../persistence/product.entity';
import { ProductImageEntity } from '../persistence/product-image.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ProductsSeeder {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productRepo: Repository<ProductEntity>,
    @InjectRepository(ProductImageEntity)
    private readonly imageRepo: Repository<ProductImageEntity>,
  ) {}

  async seed(): Promise<void> {
    const count = await this.productRepo.count();
    if (count > 0) {
      console.log('Products already seeded, skipping...');
      return;
    }

    const products = [
      {
        name: 'Apple Macbook Air',
        description:
          'Apple Macbook Air 15.6" con procesador Intel Core i5, 8GB RAM, 256GB SSD',
        priceCents: 8999000,
        stockUnits: 15,
        isActive: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800',
            altText: 'Apple Macbook Air vista frontal',
            sortOrder: 0,
          },
          {
            url: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=800',
            altText: 'Apple Macbook Air vista lateral',
            sortOrder: 1,
          },
        ],
      },
      {
        name: 'Smartphone Samsung Galaxy',
        description: 'Iphone 11 128GB, doble cámara 12MP',
        priceCents: 2499000,
        stockUnits: 30,
        isActive: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800',
            altText: 'Iphone 11 frontal',
            sortOrder: 0,
          },
        ],
      },
      {
        name: 'Auriculares Sony WH-1000XM4',
        description:
          'Auriculares inalámbricos con cancelación de ruido activa, batería 30h',
        priceCents: 1299000,
        stockUnits: 25,
        isActive: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
            altText: 'Auriculares Sony WH-1000XM4',
            sortOrder: 0,
          },
          {
            url: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800',
            altText: 'Auriculares Sony WH-1000XM4 de lado',
            sortOrder: 1,
          },
        ],
      },
      {
        name: 'Mouse Logitech MX Master 3',
        description:
          'Mouse ergonómico inalámbrico con sensor de alta precisión, batería recargable',
        priceCents: 299000,
        stockUnits: 50,
        isActive: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=800',
            altText: 'Mouse Logitech MX Master 3',
            sortOrder: 0,
          },
        ],
      },
      {
        name: 'Teclado Mecánico RGB',
        description:
          'Teclado mecánico con switches Cherry MX, retroiluminación RGB, USB-C',
        priceCents: 599000,
        stockUnits: 20,
        isActive: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=800',
            altText: 'Teclado mecánico RGB vista superior',
            sortOrder: 0,
          },
          {
            url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800',
            altText: 'Teclado mecánico RGB iluminado',
            sortOrder: 1,
          },
        ],
      },
      {
        name: 'Monitor LG UltraWide 29"',
        description:
          'Monitor LG UltraWide 29" IPS, resolución 2560x1080, 75Hz, FreeSync',
        priceCents: 1299000,
        stockUnits: 12,
        isActive: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800',
            altText: 'Monitor LG UltraWide 29"',
            sortOrder: 0,
          },
        ],
      },
      {
        name: 'Tablet iPad Air',
        description:
          'iPad Air 10.9" 64GB, chip A14 Bionic, pantalla Retina, compatible con Apple Pencil',
        priceCents: 3499000,
        stockUnits: 18,
        isActive: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800',
            altText: 'Tablet iPad Air frontal',
            sortOrder: 0,
          },
          {
            url: 'https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?w=800',
            altText: 'Tablet iPad Air con Apple Pencil',
            sortOrder: 1,
          },
        ],
      },
      {
        name: 'Webcam Logitech C920',
        description:
          'Webcam Full HD 1080p con autofoco, micrófono estéreo integrado',
        priceCents: 399000,
        stockUnits: 35,
        isActive: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1587825147138-346237046c2e?w=800',
            altText: 'Webcam Logitech C920',
            sortOrder: 0,
          },
        ],
      },
    ];

    for (const prodData of products) {
      const productId = uuidv4();
      const product = this.productRepo.create({
        id: productId,
        name: prodData.name,
        description: prodData.description,
        priceCents: prodData.priceCents,
        stockUnits: prodData.stockUnits,
        isActive: prodData.isActive,
      });
      await this.productRepo.save(product);

      const images = prodData.images.map((imgData) =>
        this.imageRepo.create({
          id: uuidv4(),
          productId,
          url: imgData.url,
          altText: imgData.altText,
          sortOrder: imgData.sortOrder,
        }),
      );
      await this.imageRepo.save(images);
    }

    console.log(`Seeded ${products.length} products with images`);
  }
}
