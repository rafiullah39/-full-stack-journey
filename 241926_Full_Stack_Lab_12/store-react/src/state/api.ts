import axios, { AxiosError } from 'axios';

export type Product = { id:number; img:string; name:string; cat:string; tag:string; price:number; rating:number; rev:number; desc:string };
export type CartItem = { productId:number; name:string; img:string; price:number; size:string; qty:number; lineTotal:number };
export type Cart = { items:CartItem[]; count:number; subtotal:number; shipping:number; total:number };
export type User = { id:number; name:string; email:string; role:string };
export type Review = { id:number; rating:number; comment:string; createdAt:string; user?:{name:string}; userName?:string };
export type Order = { id:number; status:string; total:number; createdAt:string; items?:Array<{name:string; qty:number; size:string}> };
export const emptyCart:Cart = {items:[],count:0,subtotal:0,shipping:0,total:0};

type ApiEnvelope<T> = { success:boolean; data:T; message?:string|string[] };

// Vite proxies /api to NestJS in development. Every store request uses this client.
const client = axios.create({ baseURL:'/api', timeout:10000 });

export async function api<T>(path:string, method='GET', body?:unknown, token?:string|null):Promise<T> {
  try {
    const response = await client.request<ApiEnvelope<T>>({
      url:path,
      method,
      data:body,
      headers:token?{Authorization:`Bearer ${token}`}:{},
    });
    if (!response.data?.success) {
      const detail=response.data?.message;
      throw new Error(Array.isArray(detail)?detail.join(' • '):detail||'Request failed');
    }
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const detail=(error as AxiosError<{message?:string|string[]}>).response?.data?.message;
      if (detail) throw new Error(Array.isArray(detail)?detail.join(' • '):detail);
      if (error.code==='ECONNABORTED') throw new Error('The server took too long to respond. Please try again.');
      if (!error.response) throw new Error('Cannot reach the store API. Start the NestJS server on port 3000.');
      throw new Error(`Request failed (${error.response.status})`);
    }
    throw error;
  }
}

export const money=(value:number)=>'Rs. '+Number(value||0).toLocaleString('en-PK');
export const productImage=(key:string)=>key||'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#e9e1d5"/><text x="200" y="200" text-anchor="middle" fill="#14213d" font-family="serif" font-size="24">Rafi’s Collection</text></svg>');
