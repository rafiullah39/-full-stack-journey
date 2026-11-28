import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

export interface Review {
  userId: number;
  user: string;
  rating: number;
  comment: string;
}

export interface Product {
  id: number;
  img: string;
  name: string;
  cat: string;
  tag: string;
  price: number;
  rating: number;
  rev: number;
  desc: string;
  reviews: Review[];
}

@Injectable()
export class ProductsService {
  private nextId = 7;
  private products: Product[] = [
    { id: 1, img: 'p1', name: 'The Swat Valley Heirloomed Shalwar Kameez', cat: 'Shalwar Kameez', tag: 'Bespoke Heritage', price: 38500, rating: 5.0, rev: 102, desc: 'Cream boski silk with tonal banarsi kameez detail.', reviews: [] },
    { id: 2, img: 'p2', name: 'Old-School Retro Camp Collar Shirt', cat: 'Vintage Shirts', tag: 'Vintage Classic', price: 18000, rating: 4.8, rev: 89, desc: '1970s block-printed slub cotton in indigo & terracotta.', reviews: [] },
    { id: 3, img: 'p3', name: 'Nawab Zari Embellished Raw Silk Waistcoat', cat: 'Waistcoats', tag: 'Hand-Embroidered', price: 32500, rating: 5.0, rev: 206, desc: 'Midnight royal cobalt with antique gold dabka work.', reviews: [] },
    { id: 4, img: 'p4', name: 'Peshawari Kurta with Hand-Pleated Shalwar', cat: 'Shalwar Kameez', tag: 'Limited Batch', price: 25000, rating: 4.9, rev: 76, desc: 'Sage olive khaddar with authentic wide-cut chest canvas.', reviews: [] },
    { id: 5, img: 'p5', name: 'Artisanal Cuban Linen Vintage Shirt', cat: 'Vintage Shirts', tag: 'Pure Linen', price: 19800, rating: 4.9, rev: 115, desc: 'Saffron ochre pure linen with mother-of-pearl buttons.', reviews: [] },
    { id: 6, img: 'p6', name: 'Imperial Jamawar Occasion Kameez Set', cat: 'Royal Kurtas', tag: 'Bridal / Occasion', price: 48000, rating: 5.0, rev: 170, desc: 'Deep maroon & gold jacquard with pleated chudidar.', reviews: [] },
  ];

  findAll(category?: string) {
    if (!category || category === 'All') return this.products;
    return this.products.filter((p) => p.cat === category);
  }

  getCategories() {
    return ['All', ...new Set(this.products.map((p) => p.cat))];
  }

  findOne(id: number) {
    const product = this.products.find((p) => p.id === id);
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return product;
  }

  // used by the cart: returns undefined (instead of throwing) if the product was deleted
  findOneOrNull(id: number) {
    return this.products.find((p) => p.id === id);
  }

  getReviews(id: number) {
    return this.findOne(id).reviews;
  }

  addReview(id: number, userId: number, userName: string, rating: number, comment: string) {
    const product = this.findOne(id);
    product.reviews.push({ userId, user: userName, rating, comment });
    // update the average rating and review count
    product.rating = Math.round(((product.rating * product.rev + rating) / (product.rev + 1)) * 10) / 10;
    product.rev += 1;
    return product;
  }

  // ----- admin only -----
  create(dto: CreateProductDto) {
    const product: Product = {
      id: this.nextId++,
      img: dto.img ?? '',
      name: dto.name,
      cat: dto.cat,
      tag: dto.tag ?? '',
      price: dto.price,
      rating: 0,
      rev: 0,
      desc: dto.desc,
      reviews: [],
    };
    this.products.push(product);
    return product;
  }

  update(id: number, dto: UpdateProductDto) {
    const product = this.findOne(id);
    Object.assign(product, dto);
    return product;
  }

  remove(id: number) {
    const product = this.findOne(id);
    this.products = this.products.filter((p) => p.id !== id);
    return { deleted: true, id: product.id, name: product.name };
  }
}
