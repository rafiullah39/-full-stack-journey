import 'dotenv/config';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';

const base='http://127.0.0.1:3000';
let child;
async function start() {
  child=spawn(process.execPath,['dist/main.js'],{env:{...process.env,PIPELINE_TRACE:'off'},stdio:'ignore'});
  for(let i=0;i<80;i++) {
    if(child.exitCode!==null)throw new Error(`API exited: ${child.exitCode}`);
    try { const response=await fetch(`${base}/products`); if(response.ok)return; } catch {}
    await new Promise(r=>setTimeout(r,250));
  }
  throw new Error('API did not start');
}
async function stop(){if(child){child.kill();await new Promise(resolve=>child.once('exit',resolve));child=undefined;}}
async function call(method,path,body,token,status){const response=await fetch(base+path,{method,headers:{...(body?{'content-type':'application/json'}:{}),...(token?{authorization:`Bearer ${token}`}:{})},body:body?JSON.stringify(body):undefined});const json=await response.json();assert.equal(response.status,status,`${method} ${path}: ${JSON.stringify(json)}`);assert.ok(response.headers.get('x-request-id'));assert.equal(json.success,status<400);return json.data;}
try {
  await start();
  const email=`lab10-${randomUUID()}@example.test`;
  const signup=await call('POST','/auth/signup',{name:'Persistence Tester',email,password:'abc123',confirmPassword:'abc123'},null,201);
  const token=signup.access_token;
  const products=await call('GET','/products',null,null,200);
  assert.ok(products.length>=6);
  await call('POST','/cart',{productId:products[0].id,size:'M'},token,201);
  const order=await call('POST','/orders',{name:'Persistence Tester',phone:'03001234567',email,city:'Islamabad',address:'Lab 10 Room 1',paymentMethod:'Cash on Delivery'},token,201);
  assert.ok(order.id);
  await call('POST',`/products/${products[0].id}/reviews`,{rating:5,comment:'Persist this review'},token,201);
  await call('POST','/cart',{productId:products[1].id,size:'L'},token,201);
  await call('GET','/cart',null,null,401);
  await call('GET','/products/not-an-id',null,null,400);
  const admin=await call('POST','/auth/login',{email:process.env.SEED_ADMIN_EMAIL,password:process.env.SEED_ADMIN_PASSWORD},null,200);
  await call('POST','/products',{name:'Forbidden Item',cat:'Test',price:100,desc:'Cannot add'},token,403);
  const productName=`Lab 10 Test ${randomUUID().slice(0,8)}`;
  const newProduct=await call('POST','/products',{name:productName,cat:'Lab',price:1000,desc:'PostgreSQL persistence test product'},admin.access_token,201);
  await stop();
  await start();
  const login=await call('POST','/auth/login',{email,password:'abc123'},null,200);
  const persistedCart=await call('GET','/cart',null,login.access_token,200);
  assert.ok(persistedCart.items.some(x=>x.productId===products[1].id && x.size==='L'));
  const orders=await call('GET','/orders/my',null,login.access_token,200);
  assert.ok(orders.some(x=>x.id===order.id));
  const reviews=await call('GET',`/products/${products[0].id}/reviews`,null,null,200);
  assert.ok(reviews.some(x=>x.comment==='Persist this review'));
  assert.equal((await call('GET',`/products/${newProduct.id}`,null,null,200)).name,productName);
  console.log('PostgreSQL persistence passed: signup, admin product, cart/checkout, orders, reviews, restart, pipeline errors');
} finally { await stop(); }
