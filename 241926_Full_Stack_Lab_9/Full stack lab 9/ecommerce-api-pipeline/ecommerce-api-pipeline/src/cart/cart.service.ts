import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductsService } from '../products/products.service';

export interface CartItem {
  productId: number;
  size: string;
  qty: number;
}

@Injectable()
export class CartService {
  private carts = new Map<number, CartItem[]>(); // userId -> items

  constructor(private readonly productsService: ProductsService) {}

  private getItems(userId: number): CartItem[] {
    if (!this.carts.has(userId)) this.carts.set(userId, []);
    return this.carts.get(userId)!;
  }

  private findIndex(items: CartItem[], productId: number, size: string) {
    const i = items.findIndex((c) => c.productId === productId && c.size === size);
    if (i === -1) throw new NotFoundException('Item not in cart.');
    return i;
  }

  // DISPLAY CART (free shipping from Rs. 50,000, otherwise Rs. 500 - same rule as the HTML page)
  getCart(userId: number) {
    const lines: any[] = [];
    for (const c of this.getItems(userId)) {
      const p = this.productsService.findOneOrNull(c.productId);
      if (!p) continue; // product was deleted by admin -> skip it
      lines.push({
        productId: p.id,
        name: p.name,
        img: p.img,
        price: p.price,
        size: c.size,
        qty: c.qty,
        lineTotal: p.price * c.qty,
      });
    }
    const subtotal = lines.reduce((s, i) => s + i.lineTotal, 0);
    const shipping = subtotal === 0 ? 0 : subtotal >= 50000 ? 0 : 500;
    return {
      items: lines,
      count: lines.reduce((s, i) => s + i.qty, 0),
      subtotal,
      shipping,
      total: subtotal + shipping,
    };
  }

  addItem(userId: number, productId: number, size = 'M') {
    this.productsService.findOne(productId); // 404 if product doesn't exist
    const items = this.getItems(userId);
    const existing = items.find((c) => c.productId === productId && c.size === size);
    if (existing) existing.qty++;
    else items.push({ productId, size, qty: 1 });
    return this.getCart(userId);
  }

  // qty 0 removes the item
  updateQty(userId: number, productId: number, size: string, qty: number) {
    const items = this.getItems(userId);
    const i = this.findIndex(items, productId, size);
    if (qty < 1) items.splice(i, 1);
    else items[i].qty = qty;
    return this.getCart(userId);
  }

  // merges with the same product+size if it already exists
  changeSize(userId: number, productId: number, size: string, newSize: string) {
    const items = this.getItems(userId);
    const i = this.findIndex(items, productId, size);
    const other = items.findIndex((c, j) => j !== i && c.productId === productId && c.size === newSize);
    if (other > -1) {
      items[other].qty += items[i].qty;
      items.splice(i, 1);
    } else {
      items[i].size = newSize;
    }
    return this.getCart(userId);
  }

  removeItem(userId: number, productId: number, size: string) {
    const items = this.getItems(userId);
    items.splice(this.findIndex(items, productId, size), 1);
    return this.getCart(userId);
  }

  clear(userId: number) {
    this.getItems(userId).length = 0;
    return this.getCart(userId);
  }
}
