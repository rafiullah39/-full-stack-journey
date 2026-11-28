import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { CartService } from '../cart/cart.service';
import { CheckoutDto } from './dto/checkout.dto';

export interface Order {
  id: string;
  userId: number;
  items: any[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  cardLast4?: string;
  delivery: { name: string; phone: string; email: string; city: string; zip: string; address: string; note: string };
  status: string;
  createdAt: string;
}

@Injectable()
export class OrdersService {
  private orders: Order[] = [];

  constructor(private readonly cartService: CartService) {}

  // CHECKOUT: data is already validated by the pipes -> build the order from the cart -> empty the cart
  placeOrder(userId: number, dto: CheckoutDto) {
    const cart = this.cartService.getCart(userId);
    if (!cart.items.length) throw new BadRequestException('Your cart is empty.');

    const paymentMethod = dto.paymentMethod ?? 'Cash on Delivery';
    const order: Order = {
      id: this.newOrderId(),
      userId,
      items: cart.items,
      subtotal: cart.subtotal,
      shipping: cart.shipping,
      total: cart.total,
      paymentMethod,
      cardLast4: paymentMethod === 'Card' ? dto.card?.number.slice(-4) : undefined, // never store the full card
      delivery: {
        name: dto.name,
        phone: dto.phone,
        email: dto.email.toLowerCase(),
        city: dto.city,
        zip: dto.zip ?? '',
        address: dto.address,
        note: dto.note ?? '',
      },
      status: 'Placed',
      createdAt: new Date().toISOString(),
    };
    this.orders.push(order);
    this.cartService.clear(userId);
    return order;
  }

  findMine(userId: number) {
    return this.orders.filter((o) => o.userId === userId);
  }

  findAll() {
    return this.orders;
  }

  findOne(orderId: string, user: AuthUser) {
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) throw new NotFoundException(`Order ${orderId} not found`);
    if (order.userId !== user.id && user.role !== 'admin') {
      throw new ForbiddenException('This order belongs to another customer.');
    }
    return order;
  }

  cancel(orderId: string, user: AuthUser) {
    const order = this.findOne(orderId, user);
    if (order.status !== 'Placed') throw new BadRequestException(`A "${order.status}" order can no longer be cancelled.`);
    order.status = 'Cancelled';
    return order;
  }

  updateStatus(orderId: string, status: string) {
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) throw new NotFoundException(`Order ${orderId} not found`);
    order.status = status;
    return order;
  }

  private newOrderId() {
    let id: string;
    do {
      id = 'RC-' + Math.floor(100000 + Math.random() * 900000);
    } while (this.orders.some((o) => o.id === id));
    return id;
  }
}
