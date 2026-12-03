# Rafi's Collection - NestJS E-commerce API with PostgreSQL (Lab 10)

Lab 10 replaces the in-memory users, products, carts, and orders with TypeORM repositories backed by PostgreSQL. Run the setup steps in the parent `README.md` before starting the API. The request pipeline and HTML store integration from Lab 9 are preserved.

Version 1 had only modules + controllers + services.
Version 2 adds the **complete Nest request pipeline**: middleware, guards, interceptors, pipes, exception filter
(plus DTOs, custom decorators and JWT login).

## Frontend (the HTML store)
`ecomerce_web_page.html` (given next to this folder) now talks to this API with `fetch`:
products + categories, login/signup (JWT), cart, checkout, reviews and "My Orders" all come from the server.
1. Start this API first (`npm run start:dev`).
2. Open `ecomerce_web_page.html` in Chrome (double-click, or VS Code "Live Server").
Guests can browse; adding to the cart needs a login (the cart now lives on the server, per user).

## Run it
```
npm ci
npm run db:create
npm run db:check
npm run db:migrate
npm run db:seed
npm run start:dev
```
Server: http://localhost:3000 - test with `requests.http` (VS Code "REST Client" extension).
Stop any old server on port 3000 first. Data is now stored in PostgreSQL and survives an API restart.

The seed creates `admin@rc.com` with the password set in your local `.env` file as `SEED_ADMIN_PASSWORD`. Customers: sign up through `/auth/signup`.

Hide the pipeline log: `set PIPELINE_TRACE=off` (cmd) or `$env:PIPELINE_TRACE="off"` (PowerShell) before starting.

## The pipeline - what happens to ONE request, in order

```
Client request
   1. MIDDLEWARE        LoggerMiddleware        adds x-request-id, logs method + url        (global)
   2. GUARD             AuthGuard               "are you logged in?" checks the JWT token   (global)
   3. GUARD             RolesGuard              "are you allowed?" checks @Roles('admin')   (route)
   4. INTERCEPTOR (in)  LoggingInterceptor      starts timer                                (global)
                        TransformInterceptor    (waits for the response)                    (global)
                        TimeoutInterceptor      8 second limit                              (OrdersController)
   5. PIPES             TrimPipe -> ValidationPipe -> ParseIntPipe / ParseSizePipe          (global + param)
   6. CONTROLLER -> SERVICE   the real work
   7. INTERCEPTOR (out) wraps the result as { success, statusCode, path, timestamp, data } and logs the time
   8. EXCEPTION FILTER  AllExceptionsFilter     only if something above threw an error      (global)
Response to client
```
If any step throws, the request jumps straight to the **Exception Filter** and the later steps never run.
(Example: a bad body is stopped at step 5, so the controller never runs.)

| Piece | What it answers | Can stop the request? | Where in the code |
|---|---|---|---|
| Middleware | "log / prepare the raw request" | rarely | `common/middleware`, set in `app.module.ts` `configure()` |
| Guard | "may this request continue?" (true/false) | yes (401 / 403) | `common/guards` |
| Interceptor | "do something before AND after the handler" | can | `common/interceptors` |
| Pipe | "is this input valid / convert it" | yes (400) | `common/pipes`, `main.ts`, DTOs |
| Exception filter | "turn any error into a clean response" | - | `common/filters` |

Scopes used: global (`APP_GUARD`, `APP_INTERCEPTOR`, `APP_FILTER` in `app.module.ts`, `useGlobalPipes` in `main.ts`),
controller (`@UseInterceptors` on OrdersController), route (`@UseGuards(RolesGuard)`, `@Param('id', ParseIntPipe)`).

Custom decorators: `@Public()` (skip login), `@Roles('admin')`, `@CurrentUser()` (the logged-in user).

## Routes
| Method + URL | Who | Notes |
|---|---|---|
| POST /auth/signup, /auth/login | public | login returns `access_token` |
| GET /auth/me | logged in | |
| GET /products, /products/categories, /products/:id, /products/:id/reviews | public | `?category=` filter |
| POST /products/:id/reviews | logged in | name comes from the token |
| POST /products, PATCH /products/:id, DELETE /products/:id | admin | |
| GET /cart, POST /cart, PATCH /cart/quantity, PATCH /cart/size, DELETE /cart/items/:productId/:size, DELETE /cart | logged in | cart belongs to the token's user |
| POST /orders, GET /orders/my, GET /orders/:orderId, PATCH /orders/:orderId/cancel | logged in | owner (or admin) only |
| GET /orders, PATCH /orders/:orderId/status | admin | |

Send the token as header: `Authorization: Bearer <access_token>`.

## What changed from v1
- Cart/orders URLs no longer have `:userId` - the user comes from the token (nobody can touch another user's cart).
- Passwords are hashed (scrypt), not stored as plain text.
- Every success response is wrapped in `{ success, statusCode, path, timestamp, data }`; every error in `{ success:false, statusCode, error, message, path, timestamp }`.
- Validation moved from the services into DTO classes + ValidationPipe.
- New: admin product management, order cancel / status, 403 on other people's orders.

## Folder map
```
src/
  main.ts                    global pipes, CORS
  app.module.ts              global guard / interceptors / filter + middleware
  common/
    middleware/  guards/  interceptors/  pipes/  filters/  decorators/
    constants.ts  trace.ts
  auth/  products/  cart/  orders/     (module + controller + service + dto/)
```
