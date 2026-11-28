import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';

const child = spawn(process.execPath, ['dist/main.js'], { stdio: 'ignore', env: { ...process.env, PIPELINE_TRACE: 'off' } });
const base = 'http://127.0.0.1:3000';
async function call(method, path, body, token, status) {
  const response = await fetch(base + path, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const json = await response.json();
  assert.equal(response.status, status, `${method} ${path}: ${JSON.stringify(json)}`);
  return json.data;
}
try {
  let ready = false;
  for (let i = 0; i < 40; i++) { try { await fetch(base + '/products'); ready = true; break; } catch { await new Promise(r => setTimeout(r, 250)); } }
  assert.ok(ready, 'API did not start');
  const products = await call('GET', '/products', null, null, 200);
  assert.ok(Array.isArray(products) && products.length);
  await call('GET', '/cart', null, null, 401);
  const signup = await call('POST', '/auth/signup', { name: 'Lab Tester', email: 'lab9@test.com', password: 'abc123', confirmPassword: 'abc123' }, null, 201);
  const token = signup.access_token;
  assert.ok(token);
  await call('GET', '/auth/me', null, token, 200);
  await call('GET', '/products/abc', null, null, 400);
  await call('POST', '/products', { name: 'Blocked', cat: 'Test', price: 1, desc: 'Test' }, token, 403);
  const cart = await call('POST', '/cart', { productId: products[0].id, size: 'M' }, token, 201);
  assert.ok(cart.items.length);
  await call('GET', '/cart', null, token, 200);
  await call('POST', '/products/1/reviews', { rating: 5, comment: 'Good product' }, token, 201);
  const order = await call('POST', '/orders', { name: 'Lab Tester', phone: '03001234567', email: 'lab9@test.com', city: 'Islamabad', address: 'House 1, Street 2', paymentMethod: 'Cash on Delivery' }, token, 201);
  assert.ok(order.id);
  await call('GET', '/orders/my', null, token, 200);
  await call('GET', `/orders/${order.id}`, null, token, 200);
  await call('PATCH', `/orders/${order.id}/cancel`, null, token, 200);
  console.log('Lab 9 smoke checks passed');
} finally { child.kill(); }
