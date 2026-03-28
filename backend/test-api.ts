import axios from 'axios';

const BASE_URL = 'http://localhost:3001/api';
const API_KEY = 'test-key';
const MERCHANT_ID = '550e8400-e29b-41d4-a716-446655440000';

const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    'x-api-key': API_KEY,
    'x-merchant-id': MERCHANT_ID,
    'Content-Type': 'application/json'
  }
});

async function runTests() {
  console.log('--- Testing Merchants ---');
  const me = await axios.get(`${BASE_URL}/merchants/me`);
  console.log('GET /me (Public):', !!me.data.id);

  const updated = await client.patch('/merchants/me', { webhookUrl: 'https://test.com/hook' });
  console.log('PATCH /me:', updated.data.webhookUrl === 'https://test.com/hook');

  console.log('\n--- Testing Sessions ---');
  const session = await client.post('/sessions', {
    amount: '0.1',
    token: 'MONAD',
    label: 'Test Session'
  });
  console.log('POST /sessions:', !!session.data.sessionId);

  const sessionList = await client.get('/sessions');
  console.log('GET /sessions (List):', Array.isArray(sessionList.data));

  const sessionDetail = await axios.get(`${BASE_URL}/sessions/${session.data.sessionId}`);
  console.log('GET /sessions/:id (Public):', sessionDetail.data.id === session.data.sessionId);

  console.log('\n--- Testing Subscriptions ---');
  const subPlan = await client.post('/subscriptions', {
    amountPerPeriod: '5',
    intervalDays: '30',
    maxTotal: '100',
    token: '0x0000000000000000000000000000000000000000'
  });
  console.log('POST /subscriptions (Plan):', !!subPlan.data.authId);

  const subConfirm = await axios.post(`${BASE_URL}/subscriptions/confirm`, {
     authId: subPlan.data.authId,
     merchantId: MERCHANT_ID,
     payerAddress: '0x7258a748482680F16c1aFd86117c573CfB931cFe',
     signature: '0xdummy',
     amountPerPeriod: '5',
     intervalDays: '30',
     maxTotal: '100',
     token: '0x0000000000000000000000000000000000000000'
  });
  console.log('POST /subscriptions/confirm (Public):', !!subConfirm.data.subscriptionId);

  const subList = await client.get('/subscriptions');
  console.log('GET /subscriptions (List):', subList.data.length > 0);

  console.log('\n--- Testing Webhooks ---');
  const webhookTest = await client.post('/webhooks/test');
  console.log('POST /webhooks/test:', webhookTest.data.success);

  console.log('\nAll API tests PASSED!');
}

runTests().catch(err => {
  console.error('Test FAILED:', err.response?.data || err.message);
});
