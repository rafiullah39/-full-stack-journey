# Full Stack Lab 12 — Axios Frontend and Backend Connection

This lab extends the Lab 11 React store. `store-react/src/state/api.ts` uses an Axios instance to connect every storefront feature to the included NestJS API. Products, category filters, sign in, sign up, cart, checkout, reviews, and order history all call the backend through this client. The client unwraps the API's `{ success, data }` response, sends the JWT for protected routes, and shows server, timeout, and connection errors. React components and state from Lab 11 remain in use.

## Run locally

1. Install and start PostgreSQL. Copy `ecommerce-api/.env.example` to `ecommerce-api/.env` and enter local database and JWT credentials.
2. In `ecommerce-api`, run `npm ci`, `npm run db:create`, `npm run db:migrate`, `npm run db:seed`, then `npm run start:dev` (port 3000).
3. In `store-react`, run `npm ci` and `npm run dev` (port 5173).

Vite proxies Axios requests under `/api` to the NestJS server. The application has no hardcoded database credentials. Local `.env`, dependencies, and build output are ignored by Git.

## Verification

`npm run build` in both directories; `npm test` in `ecommerce-api`. The storefront uses the live API for products, account sign in/sign up, cart changes, checkout, reviews, and order history. The default database name is `rafis_collection_lab12`.
