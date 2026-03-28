import { db } from './src/db/client';
import { merchants } from './src/db/schema';
import { eq } from 'drizzle-orm';

async function verify() {
  const all = await db.select().from(merchants);
  console.log('Merchants in DB:', JSON.stringify(all, null, 2));
  
  const testMerchant = all.find(m => m.apiKey === 'test-key');
  if (!testMerchant) {
    console.log('No test-key merchant found. Seeding...');
    const [newMerchant] = await (db as any).insert(merchants).values({
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Monad Coffee Roasters',
      walletAddress: '0x7258a748482680F16c1aFd86117c573CfB931cFe',
      apiKey: 'test-key',
      webhookSecret: 'test-secret'
    }).returning();
    console.log('Seeded:', newMerchant);
  } else {
    console.log('Test merchant exists:', testMerchant.id);
  }
}

verify().catch(console.error);
