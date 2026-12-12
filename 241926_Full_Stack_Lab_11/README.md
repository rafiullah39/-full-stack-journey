# Full Stack Lab 11 — React Components and State

This lab extends the Lab 10 e-commerce store. The storefront is now a React + TypeScript application. `Header`, `Hero`, `Collections`, `ProductGrid`, `Testimonials`, and `Footer` are reusable components. Cart, authentication, catalog filters, selected sizes, checkout steps and forms, reviews, orders, and feedback use React state. The existing NestJS + TypeORM + PostgreSQL API is included in `ecommerce-api`.

## Run locally

1. Install and start PostgreSQL. Copy `ecommerce-api/.env.example` to `ecommerce-api/.env` and enter local database and JWT credentials.
2. In `ecommerce-api`, run `npm ci`, `npm run db:create`, `npm run db:migrate`, `npm run db:seed`, then `npm run start:dev` (port 3000).
3. In `store-react`, run `npm ci` and `npm run dev` (port 5173).

Vite proxies `/api` to the NestJS server. The application has no hardcoded database credentials. Local `.env`, dependencies, and build output are ignored by Git.

## Verification

`npm run build` in both directories; `npm test` in `ecommerce-api`. The storefront uses the live API for products, account sign in/sign up, cart changes, checkout, reviews, and order history. The default database name is `rafis_collection_lab11`.
