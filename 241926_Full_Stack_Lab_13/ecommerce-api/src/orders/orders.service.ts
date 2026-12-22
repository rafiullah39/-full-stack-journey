import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { CartService } from '../cart/cart.service';
import { OrderEntity } from '../database/entities';
import { CheckoutDto } from './dto/checkout.dto';

@Injectable()
export class OrdersService {
  constructor(@InjectRepository(OrderEntity) private orders: Repository<OrderEntity>, private cart: CartService) {}
  async placeOrder(userId: number, dto: CheckoutDto) {
    const cart = await this.cart.getCart(userId);
    if (!cart.items.length) throw new BadRequestException('Your cart is empty.');
    const paymentMethod = dto.paymentMethod ?? 'Cash on Delivery';
    const order = await this.orders.save(this.orders.create({
      userId, items: cart.items, subtotal: cart.subtotal, shipping: cart.shipping, total: cart.total,
      paymentMethod, cardLast4: paymentMethod === 'Card' ? dto.card?.number.slice(-4) : undefined,
      delivery: { name: dto.name, phone: dto.phone, email: dto.email.toLowerCase(), city: dto.city, zip: dto.zip ?? '', address: dto.address, note: dto.note ?? '' },
      status: 'Placed',
    }));
    await this.cart.clear(userId);
    return order;
  }
  findMine(userId: number) { return this.orders.find({ where: { userId }, order: { createdAt: 'DESC' } }); }
  findAll() { return this.orders.find({ order: { createdAt: 'DESC' } }); }
  async findOne(orderId: string, user: AuthUser) {
    const order = await this.orders.findOneBy({ id: orderId });
    if (!order) throw new NotFoundException(`Order ${orderId} not found`);
    if (order.userId !== user.id && user.role !== 'admin') throw new ForbiddenException('This order belongs to another customer.');
    return order;
  }
  async cancel(orderId: string, user: AuthUser) {
    const order = await this.findOne(orderId, user);
    if (order.status !== 'Placed') throw new BadRequestException(`A "${order.status}" order can no longer be cancelled.`);
    order.status = 'Cancelled'; return this.orders.save(order);
  }
  async updateStatus(orderId: string, status: string) {
    const order = await this.orders.findOneBy({ id: orderId });
    if (!order) throw new NotFoundException(`Order ${orderId} not found`);
    order.status = status; return this.orders.save(order);
  }
}
