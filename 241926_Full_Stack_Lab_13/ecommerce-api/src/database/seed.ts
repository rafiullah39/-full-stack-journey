import { randomBytes, scryptSync } from 'crypto';
import dataSource from './data-source';
import { ProductEntity, UserEntity } from './entities';
const products = [
  ['p1','The Swat Valley Heirloomed Shalwar Kameez','Shalwar Kameez','Bespoke Heritage',38500,5,102,'Cream boski silk with tonal banarsi kameez detail.'],
  ['p2','Old-School Retro Camp Collar Shirt','Vintage Shirts','Vintage Classic',18000,4.8,89,'1970s block-printed slub cotton in indigo & terracotta.'],
  ['p3','Nawab Zari Embellished Raw Silk Waistcoat','Waistcoats','Hand-Embroidered',32500,5,206,'Midnight royal cobalt with antique gold dabka work.'],
  ['p4','Peshawari Kurta with Hand-Pleated Shalwar','Shalwar Kameez','Limited Batch',25000,4.9,76,'Sage olive khaddar with authentic wide-cut chest canvas.'],
  ['p5','Artisanal Cuban Linen Vintage Shirt','Vintage Shirts','Pure Linen',19800,4.9,115,'Saffron ochre pure linen with mother-of-pearl buttons.'],
  ['p6','Imperial Jamawar Occasion Kameez Set','Royal Kurtas','Bridal / Occasion',48000,5,170,'Deep maroon & gold jacquard with pleated chudidar.'],
] as const;
async function main() {
  await dataSource.initialize();
  const users=dataSource.getRepository(UserEntity), catalog=dataSource.getRepository(ProductEntity);
  const adminEmail=process.env.SEED_ADMIN_EMAIL || 'admin@rc.com';
  const adminPassword=process.env.SEED_ADMIN_PASSWORD;
  if (!await users.existsBy({email:adminEmail})) {
    if (!adminPassword) throw new Error('Set SEED_ADMIN_PASSWORD in .env before first seed');
    const salt=randomBytes(16).toString('hex');
    await users.save(users.create({name:'Store Admin',email:adminEmail,role:'admin',passwordHash:`${salt}:${scryptSync(adminPassword,salt,32).toString('hex')}`}));
  }
  for (const [img,name,cat,tag,price,rating,rev,desc] of products) {
    if (!await catalog.existsBy({name})) await catalog.save(catalog.create({img,name,cat,tag,price,rating,rev,desc,reviews:[]}));
  }
  console.log('Seed complete:', await catalog.count(), 'products; admin:', adminEmail);
  await dataSource.destroy();
}
main().catch(error=>{console.error('Seed failed:',error.message);process.exitCode=1;});
