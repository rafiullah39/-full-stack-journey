import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('users') @Unique(['email'])
export class UserEntity {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ length: 120 }) name!: string;
  @Column({ length: 255 }) email!: string;
  @Column({ name: 'password_hash' }) passwordHash!: string;
  @Column({ length: 20 }) role!: 'customer' | 'admin';
}

@Entity('products')
export class ProductEntity {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ default: '' }) img!: string;
  @Column() name!: string;
  @Column() cat!: string;
  @Column({ default: '' }) tag!: string;
  @Column({ type: 'integer' }) price!: number;
  @Column({ type: 'real', default: 0 }) rating!: number;
  @Column({ type: 'integer', default: 0 }) rev!: number;
  @Column({ type: 'text', default: '' }) desc!: string;
  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" }) reviews!: { userId: number; user: string; rating: number; comment: string }[];
}

@Entity('carts')
export class CartEntity {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ name: 'user_id', unique: true }) userId!: number;
  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" }) items!: { productId: number; size: string; qty: number }[];
}

@Entity('orders')
export class OrderEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'user_id' }) userId!: number;
  @Column({ type: 'jsonb' }) items!: unknown[];
  @Column({ type: 'integer' }) subtotal!: number;
  @Column({ type: 'integer' }) shipping!: number;
  @Column({ type: 'integer' }) total!: number;
  @Column({ name: 'payment_method' }) paymentMethod!: string;
  @Column({ name: 'card_last4', nullable: true }) cardLast4?: string;
  @Column({ type: 'jsonb' }) delivery!: Record<string, string>;
  @Column({ default: 'Placed' }) status!: string;
  @Column({ name: 'created_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' }) createdAt!: Date;
}

export const entities = [UserEntity, ProductEntity, CartEntity, OrderEntity];
