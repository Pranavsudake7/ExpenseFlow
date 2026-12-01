const request = require('supertest');
const app = require('../app');
const { connectTestDB, closeTestDB, clearTestDB } = require('./setup');
const User = require('../models/User');

beforeAll(async () => {
  await connectTestDB();
}, 90000);

afterAll(async () => {
  await closeTestDB();
});

afterEach(async () => {
  await clearTestDB();
});

describe('Authentication API', () => {
  const validUser = {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'Password123',
    confirmPassword: 'Password123',
  };

  it('should successfully register a new user and return user data without password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(validUser);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('_id');
    expect(res.body.data.email).toBe(validUser.email);
    expect(res.body.data.name).toBe(validUser.name);
    expect(res.body.data).not.toHaveProperty('password');

    // Verify password is hashed in database
    const dbUser = await User.findOne({ email: validUser.email }).select('+password');
    expect(dbUser).toBeDefined();
    expect(dbUser.password).not.toBe(validUser.password);
  });

  it('should reject duplicate registration with 409 status', async () => {
    // First registration
    await request(app).post('/api/auth/register').send(validUser);

    // Duplicate registration
    const res = await request(app)
      .post('/api/auth/register')
      .send(validUser);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/already registered/i);
  });

  it('should successfully login with valid credentials and set cookie', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: validUser.email,
        password: validUser.password,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.email).toBe(validUser.email);

    // Verify cookie set
    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    expect(cookies.some((c) => c.includes('token='))).toBe(true);
  });

  it('should reject login with invalid password with 401', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: validUser.email,
        password: 'WrongPassword999',
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should reject access to protected route /api/auth/me without token', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should reject access with an invalid JWT token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.token.payload');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should NOT create account or register email when registration OTP is wrong', async () => {
    const emailService = require('../services/email.service');
    const User = require('../models/User');
    const spy = jest.spyOn(emailService, 'sendOtpEmail').mockResolvedValue({ messageId: 'test-otp' });

    const reqRes = await request(app)
      .post('/api/auth/register/otp/request')
      .send(validUser);
    expect(reqRes.status).toBe(200);

    const wrongRes = await request(app)
      .post('/api/auth/register/otp/verify')
      .send({ email: validUser.email, otp: '000000' });
    expect(wrongRes.status).toBe(401);

    const userInDb = await User.findOne({ email: validUser.email.toLowerCase() });
    expect(userInDb).toBeNull();

    const retryReq = await request(app)
      .post('/api/auth/register/otp/request')
      .send(validUser);
    expect(retryReq.status).toBe(200);

    spy.mockRestore();
  });
});
