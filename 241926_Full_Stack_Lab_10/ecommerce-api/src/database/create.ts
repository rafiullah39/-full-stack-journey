import 'dotenv/config';
import { Client } from 'pg';
async function main() {
  const name=process.env.DB_NAME || 'rafis_collection_lab10';
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) throw new Error('Invalid DB_NAME');
  const client=new Client({host:process.env.DB_HOST||'127.0.0.1',port:Number(process.env.DB_PORT||5432),user:process.env.DB_USER||'postgres',password:process.env.DB_PASSWORD||'',database:'postgres'});
  await client.connect();
  try { const found=await client.query('SELECT 1 FROM pg_database WHERE datname=$1',[name]); if(!found.rowCount) await client.query(`CREATE DATABASE "${name}"`); console.log('Database ready:',name); }
  finally { await client.end(); }
}
main().catch(error=>{console.error('Database create failed:',error.message);process.exitCode=1;});
