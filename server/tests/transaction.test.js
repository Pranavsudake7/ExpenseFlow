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

describe('Transaction Management API', () => {
  let token;
  let user;
  let account;

  beforeEach(async () => {
    // Register and login user
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'test@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    user = regRes.body.data;

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'Password123',
    });

    const cookie = loginRes.headers['set-cookie'];
    token = cookie ? cookie[0].split(';')[0].replace('token=', '') : '';

    // Create account for transactions
    account = await Account.create({
      user: user._id,
      name: 'Checking Account',
      type: 'bank_account',
      balance: 1000,
    });
  });

  it('should create a valid transaction and return 201', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'expense',
        amount: 250,
        category: 'Food',
        account: account._id.toString(),
        note: 'Team lunch',
        date: new Date().toISOString(),
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.amount).toBe(250);
    expect(res.body.data.category).toBe('Food');
  });

  it('should reject invalid transaction (negative amount or missing fields)', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'expense',
        amount: -100, // Invalid negative
        category: 'Food',
        account: account._id.toString(),
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should retrieve a single transaction by ID', async () => {
    const created = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'income',
        amount: 5000,
        category: 'Salary',
        account: account._id.toString(),
        date: new Date().toISOString(),
      });

    const txnId = created.body.data._id;

    const res = await request(app)
      .get(`/api/transactions/${txnId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data._id).toBe(txnId);
    expect(res.body.data.amount).toBe(5000);
  });

  it('should update an existing transaction', async () => {
    const created = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'expense',
        amount: 100,
        category: 'Travel',
        account: account._id.toString(),
        date: new Date().toISOString(),
      });

    const txnId = created.body.data._id;

    const res = await request(app)
      .put(`/api/transactions/${txnId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        amount: 150,
        note: 'Updated taxi fare',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.amount).toBe(150);
    expect(res.body.data.note).toBe('Updated taxi fare');
  });

  it('should delete an existing transaction', async () => {
    const created = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'expense',
        amount: 50,
        category: 'Bills',
        account: account._id.toString(),
        date: new Date().toISOString(),
      });

    const txnId = created.body.data._id;

    const res = await request(app)
      .delete(`/api/transactions/${txnId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);

    // Verify it is gone
    const fetchRes = await request(app)
      .get(`/api/transactions/${txnId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(fetchRes.status).toBe(404);
  });

  it('should support pagination and filtering', async () => {
    // Create 15 transactions
    for (let i = 1; i <= 15; i++) {
      await request(app)
        .post('/api/transactions')
        .set('Authorization', `Bearer ${token}`)
        .send({
          type: i % 2 === 0 ? 'income' : 'expense',
          amount: i * 10,
          category: i % 2 === 0 ? 'Salary' : 'Food',
          account: account._id.toString(),
          date: new Date().toISOString(),
        });
    }

    // Page 1 with limit 10
    const page1Res = await request(app)
      .get('/api/transactions?page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);

    expect(page1Res.status).toBe(200);
    expect(page1Res.body.data.length).toBe(10);
    expect(page1Res.body.pagination.totalTransactions).toBe(15);
    expect(page1Res.body.pagination.totalPages).toBe(2);
    expect(page1Res.body.pagination.hasNextPage).toBe(true);

    // Filter by type=expense
    const filterRes = await request(app)
      .get('/api/transactions?type=expense')
      .set('Authorization', `Bearer ${token}`);

    expect(filterRes.status).toBe(200);
    expect(filterRes.body.data.every((t) => t.type === 'expense')).toBe(true);
  });
});
