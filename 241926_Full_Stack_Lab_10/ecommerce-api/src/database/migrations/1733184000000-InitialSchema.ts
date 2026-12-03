import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1733184000000 implements MigrationInterface {
  name = 'InitialSchema1733184000000';
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE users (id SERIAL PRIMARY KEY, name varchar(120) NOT NULL, email varchar(255) NOT NULL UNIQUE, password_hash text NOT NULL, role varchar(20) NOT NULL)`);
    await queryRunner.query(`CREATE TABLE products (id SERIAL PRIMARY KEY, img text NOT NULL DEFAULT '', name text NOT NULL, cat text NOT NULL, tag text NOT NULL DEFAULT '', price integer NOT NULL, rating real NOT NULL DEFAULT 0, rev integer NOT NULL DEFAULT 0, "desc" text NOT NULL DEFAULT '', reviews jsonb NOT NULL DEFAULT '[]'::jsonb)`);
    await queryRunner.query(`CREATE TABLE carts (id SERIAL PRIMARY KEY, user_id integer NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE, items jsonb NOT NULL DEFAULT '[]'::jsonb)`);
    await queryRunner.query(`CREATE TABLE orders (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id integer NOT NULL REFERENCES users(id), items jsonb NOT NULL, subtotal integer NOT NULL, shipping integer NOT NULL, total integer NOT NULL, payment_method text NOT NULL, card_last4 text, delivery jsonb NOT NULL, status text NOT NULL DEFAULT 'Placed', created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP)`);
  }
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE orders');
    await queryRunner.query('DROP TABLE carts');
    await queryRunner.query('DROP TABLE products');
    await queryRunner.query('DROP TABLE users');
  }
}
