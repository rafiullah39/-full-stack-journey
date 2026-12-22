import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartEntity } from '../database/entities';
import { ProductsService } from '../products/products.service';

export interface CartItem { productId: number; size: string; qty: number }
@Injectable()
export class CartService {
  constructor(@InjectRepository(CartEntity) private carts: Repository<CartEntity>, private products: ProductsService) {}
  private async row(userId: number) {
    let row = await this.carts.findOneBy({ userId });
    if (!row) row = await this.carts.save(this.carts.create({ userId, items: [] }));
    return row;
  }
  private index(items: CartItem[], productId: number, size: string) { const i = items.findIndex(x => x.productId === productId && x.size === size); if (i < 0) throw new NotFoundException('Item not in cart.'); return i; }
  async getCart(userId: number) {
    const row = await this.row(userId);
    const lines: any[] = [];
    for (const item of row.items) {
      const product = await this.products.findOneOrNull(item.productId);
      if (!product) continue;
      lines.push({ productId: product.id, name: product.name, img: product.img, price: product.price, size: item.size, qty: item.qty, lineTotal: product.price * item.qty });
    }
    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
    const shipping = subtotal === 0 || subtotal >= 50000 ? 0 : 500;
    return { items: lines, count: lines.reduce((sum, line) => sum + line.qty, 0), subtotal, shipping, total: subtotal + shipping };
  }
  async addItem(userId: number, productId: number, size = 'M') {
    await this.products.findOne(productId);
    const row = await this.row(userId);
    const items = [...row.items]; const existing = items.find(x => x.productId === productId && x.size === size);
    if (existing) existing.qty++; else items.push({ productId, size, qty: 1 });
    row.items = items; await this.carts.save(row); return this.getCart(userId);
  }
  async updateQty(userId: number, productId: number, size: string, qty: number) {
    const row = await this.row(userId); const items = [...row.items]; const i = this.index(items, productId, size);
    if (qty < 1) items.splice(i, 1); else items[i].qty = qty;
    row.items = items; await this.carts.save(row); return this.getCart(userId);
  }
  async changeSize(userId: number, productId: number, size: string, newSize: string) {
    const row = await this.row(userId); const items = [...row.items]; const i = this.index(items, productId, size);
    const other = items.findIndex((x, j) => j !== i && x.productId === productId && x.size === newSize);
    if (other >= 0) { items[other].qty += items[i].qty; items.splice(i, 1); } else items[i].size = newSize;
    row.items = items; await this.carts.save(row); return this.getCart(userId);
  }
  async removeItem(userId: number, productId: number, size: string) {
    const row = await this.row(userId); const items = [...row.items]; items.splice(this.index(items, productId, size), 1);
    row.items = items; await this.carts.save(row); return this.getCart(userId);
  }
  async clear(userId: number) { const row = await this.row(userId); row.items = []; await this.carts.save(row); return this.getCart(userId); }
}
