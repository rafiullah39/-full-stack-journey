import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductEntity } from '../database/entities';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(@InjectRepository(ProductEntity) private products: Repository<ProductEntity>) {}
  findAll(category?: string) { return this.products.find({ where: category && category !== 'All' ? { cat: category } : {}, order: { id: 'ASC' } }); }
  async getCategories() { return ['All', ...new Set((await this.products.find()).map(p => p.cat))]; }
  async findOne(id: number) { const product = await this.products.findOneBy({ id }); if (!product) throw new NotFoundException(`Product ${id} not found`); return product; }
  findOneOrNull(id: number) { return this.products.findOneBy({ id }); }
  async getReviews(id: number) { return (await this.findOne(id)).reviews; }
  async addReview(id: number, userId: number, userName: string, rating: number, comment: string) {
    const product = await this.findOne(id);
    product.reviews = [...product.reviews, { userId, user: userName, rating, comment }];
    product.rating = Math.round(((product.rating * product.rev + rating) / (product.rev + 1)) * 10) / 10;
    product.rev += 1;
    return this.products.save(product);
  }
  create(dto: CreateProductDto) { return this.products.save(this.products.create({ img: dto.img ?? '', name: dto.name, cat: dto.cat, tag: dto.tag ?? '', price: dto.price, rating: 0, rev: 0, desc: dto.desc, reviews: [] })); }
  async update(id: number, dto: UpdateProductDto) { const product = await this.findOne(id); Object.assign(product, dto); return this.products.save(product); }
  async remove(id: number) { const product = await this.findOne(id); await this.products.remove(product); return { deleted: true, id, name: product.name }; }
}
