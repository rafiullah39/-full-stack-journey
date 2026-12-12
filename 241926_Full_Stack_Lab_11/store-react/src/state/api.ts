export type Product = { id:number; img:string; name:string; cat:string; tag:string; price:number; rating:number; rev:number; desc:string };
export type CartItem = { productId:number; name:string; img:string; price:number; size:string; qty:number; lineTotal:number };
export type Cart = { items:CartItem[]; count:number; subtotal:number; shipping:number; total:number };
export type User = { id:number; name:string; email:string; role:string };
export type Review = { id:number; rating:number; comment:string; createdAt:string; user?:{name:string}; userName?:string };
export type Order = { id:number; status:string; total:number; createdAt:string; items?:Array<{name:string; qty:number; size:string}> };
export const emptyCart:Cart = {items:[],count:0,subtotal:0,shipping:0,total:0};
export async function api<T>(path:string, method='GET', body?:unknown, token?:string|null):Promise<T> {
  let response:Response;
  try { response = await fetch('/api'+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:`Bearer ${token}`}:{})},body:body?JSON.stringify(body):undefined}); }
  catch { throw new Error('Cannot reach the store API. Start the NestJS server on port 3000.'); }
  const json = await response.json().catch(()=>null);
  if(!response.ok || !json || json.success===false){const message=json?.message;throw new Error(Array.isArray(message)?message.join(' • '):message||`Request failed (${response.status})`)}
  return json.data as T;
}
export const money=(value:number)=>'Rs. '+Number(value||0).toLocaleString('en-PK');
export const productImage=(key:string)=>key||'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#e9e1d5"/><text x="200" y="200" text-anchor="middle" fill="#14213d" font-family="serif" font-size="24">Rafi’s Collection</text></svg>');
