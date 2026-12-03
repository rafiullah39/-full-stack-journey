# Lab 10 — PostgreSQL persistence

This folder is the Lab 9 e-commerce store extended with a PostgreSQL database. The layout is intentionally shallow:

- `ecomerce_web_page.html` — existing browser store, still using the same API routes.
- `ecommerce-api/` — NestJS API, TypeORM entities, migration, and seed.
- `lab9-source.zip` — local reference archive, excluded from Git.

## Step by step

1. Install PostgreSQL 17. On this computer the intended installation is `E:\PostgreSQL\17` and its data directory is `E:\PostgreSQL\data`.
2. In `ecommerce-api`, run `npm ci`.
3. Copy `.env.example` to `.env`. Set `DB_PASSWORD` to your local PostgreSQL password and choose a strong `JWT_SECRET` and `SEED_ADMIN_PASSWORD`. `.env` is ignored by Git.
4. Run `npm run db:create`, `npm run db:check`, `npm run db:migrate`, and `npm run db:seed` in that order. The commands create the database, check connectivity, create the tables, and insert the sample catalog and admin account. The seed is idempotent.
5. Run `npm run build` and `npm run start:dev`. Open the HTML file in a browser. Use the configured admin email/password to test admin routes; customer accounts come from signup.
6. Stop and restart the API. Products, accounts, carts, orders, and reviews should still be there. That is the key difference from Lab 9's in-memory services.

TypeORM uses explicit migrations (`synchronize: false`), so the schema is reproducible without automatic destructive changes. The API's middleware, guards, interceptors, pipes, and exception filter from Lab 9 remain in place. Database credentials are never committed.

For development, use the API's `requests.http` file. The card checkout still validates card input and stores only the last four digits. This is a classroom demo, not a production payment processor.
