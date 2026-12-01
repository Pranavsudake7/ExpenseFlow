const request = require('supertest');
const app = require('../app');
const { connectTestDB, closeTestDB, clearTestDB } = require('./setup');
const Account = require('../models/Account');

beforeAll(async () => {
  await connectTestDB();
}, 90000);

afterAll(async () => {
  await closeTestDB();
});

afterEach(async () => {
  await clearTestDB();
});

describe('Multi-User Security & Data Isolation', () => {
  let userAToken, userBToken;
  let userA, userB;
  let userAAccount, userBAccount;
  let userATransaction;

  beforeEach(async () => {
    // 1. Create User A
    const resA = await request(app).post('/api/auth/register').send({
      name: 'User A',
      email: 'usera@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    userA = resA.body.data;

    const loginA = await request(app).post('/api/auth/login').send({
      email: 'usera@example.com',
      password: 'Password123',
    });
    userAToken = loginA.headers['set-cookie'][0].split(';')[0].replace('token=', '');

    // Create Account for User A
    userAAccount = await Account.create({
      user: userA._id,
      name: "User A's Checking",
      type: 'bank_account',
      balance: 1000,
    });

    // Create Transaction for User A
    const txnResA = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        type: 'expense',
        amount: 300,
        category: 'Food',
        account: userAAccount._id.toString(),
        note: 'Secret dinner',
        date: new Date().toISOString(),
      });
    userATransaction = txnResA.body.data;

    // 2. Create User B
    const resB = await request(app).post('/api/auth/register').send({
      name: 'User B',
      email: 'userb@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    userB = resB.body.data;

    const loginB = await request(app).post('/api/auth/login').send({
      email: 'userb@example.com',
      password: 'Password123',
    });
    userBToken = loginB.headers['set-cookie'][0].split(';')[0].replace('token=', '');

    // Create Account for User B
    userBAccount = await Account.create({
      user: userB._id,
      name: "User B's Wallet",
      type: 'wallet',
      balance: 500,
    });
  });

  it('SECURITY: User B cannot read User A’s transaction by ID', async () => {
    const res = await request(app)
      .get(`/api/transactions/${userATransaction._id}`)
      .set('Authorization', `Bearer ${userBToken}`);

    // Must be 404 (or 403) so resource existence is not leaked
    expect([404, 403]).toContain(res.status);
    expect(res.body.success).toBe(false);
  });

  it('SECURITY: User B cannot update User A’s transaction', async () => {
    const res = await request(app)
      .put(`/api/transactions/${userATransaction._id}`)
      .set('Authorization', `Bearer ${userBToken}`)
      .send({
        amount: 999999,
        note: 'Tampered note by User B',
      });

    expect([404, 403]).toContain(res.status);

    // Verify User A's transaction remains unchanged
    const verifyRes = await request(app)
      .get(`/api/transactions/${userATransaction._id}`)
      .set('Authorization', `Bearer ${userAToken}`);

    expect(verifyRes.body.data.amount).toBe(300);
    expect(verifyRes.body.data.note).toBe('Secret dinner');
  });

  it('SECURITY: User B cannot delete User A’s transaction', async () => {
    const res = await request(app)
      .delete(`/api/transactions/${userATransaction._id}`)
      .set('Authorization', `Bearer ${userBToken}`);

    expect([404, 403]).toContain(res.status);

    // Verify transaction still exists for User A
    const verifyRes = await request(app)
      .get(`/api/transactions/${userATransaction._id}`)
      .set('Authorization', `Bearer ${userAToken}`);

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.data._id).toBe(userATransaction._id);
  });

  it('SECURITY: User B cannot access User A’s account details', async () => {
    const res = await request(app)
      .get(`/api/accounts/${userAAccount._id}`)
      .set('Authorization', `Bearer ${userBToken}`);

    expect([404, 403]).toContain(res.status);
  });

  it('SECURITY: User B cannot create a transaction using User A’s account', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${userBToken}`)
      .send({
        type: 'expense',
        amount: 500,
        category: 'Food',
        account: userAAccount._id.toString(), // Belongs to User A!
        date: new Date().toISOString(),
      });

    // Must fail because account does not belong to User B
    expect([400, 403, 404]).toContain(res.status);
    expect(res.body.success).toBe(false);
  });

  it('SECURITY: User B cannot list User A’s transactions in query results', async () => {
    const res = await request(app)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${userBToken}`);

    expect(res.status).toBe(200);
    // User B has not created any transactions yet, so list should be empty
    expect(res.body.data.length).toBe(0);
    expect(res.body.pagination.totalTransactions).toBe(0);
  });
});
