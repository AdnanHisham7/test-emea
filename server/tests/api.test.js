const request = require('supertest');
const mongoose = require('mongoose');

// Configure isolated test environment before loading app
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.ADMIN_EMAIL = 'admin@campus.edu';
process.env.ALLOWED_EMAIL_DOMAIN = '';
process.env.CLOUDINARY_CLOUD_NAME = '';
process.env.CLOUDINARY_API_KEY = '';
process.env.CLOUDINARY_API_SECRET = '';

const app = require('../src/app');
const User = require('../src/models/User');
const Item = require('../src/models/Item');

const TEST_MONGO_URI =
  process.env.MONGO_URI_TEST ||
  'mongodb://127.0.0.1:27017/campus_lost_found_test';

beforeAll(async () => {
  await mongoose.connect(TEST_MONGO_URI);
});

beforeEach(async () => {
  await Item.deleteMany({});
  await User.deleteMany({});
  process.env.ALLOWED_EMAIL_DOMAIN = '';
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('System endpoints', () => {
  test('GET /api/health returns { status: "ok" }', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('GET /api/config reports imageUploadEnabled false when Cloudinary keys missing', async () => {
    const res = await request(app).get('/api/config');
    expect(res.statusCode).toBe(200);
    expect(res.body.imageUploadEnabled).toBe(false);
  });
});

describe('Auth endpoints', () => {
  test('POST /api/auth/signup registers student and returns JWT', async () => {
    const res = await request(app).post('/api/auth/signup').send({
      name: 'Test Student',
      email: 'student@campus.edu',
      password: 'password123',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe('student@campus.edu');
    expect(res.body.user.role).toBe('student');
  });

  test('POST /api/auth/signup enforces ALLOWED_EMAIL_DOMAIN when set', async () => {
    process.env.ALLOWED_EMAIL_DOMAIN = 'campus.edu';

    const rejected = await request(app).post('/api/auth/signup').send({
      name: 'Outside User',
      email: 'user@gmail.com',
      password: 'password123',
    });
    expect(rejected.statusCode).toBe(400);
    expect(rejected.body.message).toMatch(/@campus\.edu/);

    const accepted = await request(app).post('/api/auth/signup').send({
      name: 'Campus User',
      email: 'user@campus.edu',
      password: 'password123',
    });
    expect(accepted.statusCode).toBe(201);
  });

  test('POST /api/auth/signup assigns admin role for ADMIN_EMAIL', async () => {
    const res = await request(app).post('/api/auth/signup').send({
      name: 'Campus Admin',
      email: 'admin@campus.edu',
      password: 'password123',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.user.role).toBe('admin');
  });

  test('POST /api/auth/login and GET /api/auth/me work with valid credentials', async () => {
    await request(app).post('/api/auth/signup').send({
      name: 'Aarav',
      email: 'aarav@campus.edu',
      password: 'password123',
    });

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'aarav@campus.edu',
      password: 'wrongpassword',
    });
    expect(badLogin.statusCode).toBe(401);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'aarav@campus.edu',
      password: 'password123',
    });
    expect(loginRes.statusCode).toBe(200);
    expect(loginRes.body.token).toBeTruthy();

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.token}`);
    expect(meRes.statusCode).toBe(200);
    expect(meRes.body.user.email).toBe('aarav@campus.edu');
  });
});

describe('Items CRUD, filtering, resolve, and admin permissions', () => {
  let studentToken;
  let otherToken;
  let adminToken;

  beforeEach(async () => {
    const s1 = await request(app).post('/api/auth/signup').send({
      name: 'Student One',
      email: 'one@campus.edu',
      password: 'password123',
    });
    studentToken = s1.body.token;

    const s2 = await request(app).post('/api/auth/signup').send({
      name: 'Student Two',
      email: 'two@campus.edu',
      password: 'password123',
    });
    otherToken = s2.body.token;

    const adm = await request(app).post('/api/auth/signup').send({
      name: 'Admin User',
      email: 'admin@campus.edu',
      password: 'password123',
    });
    adminToken = adm.body.token;
  });

  test('Full item lifecycle: create, filter/search, edit, resolve, delete', async () => {
    // Unauthenticated create fails
    const unauth = await request(app).post('/api/items').send({
      type: 'lost',
      title: 'Blue Bottle',
    });
    expect(unauth.statusCode).toBe(401);

    // Create two items
    const item1Res = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        type: 'lost',
        title: 'Casio Calculator',
        description: 'Lost near Library floor 2',
        category: 'electronics',
        location: 'Library',
        date: '2026-12-01',
        contactInfo: 'one@campus.edu',
      });
    expect(item1Res.statusCode).toBe(201);
    const item1Id = item1Res.body.item._id;

    const item2Res = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${otherToken}`)
      .send({
        type: 'found',
        title: 'Green Water Bottle',
        description: 'Found in Canteen',
        category: 'bottle',
        location: 'Canteen',
        date: '2026-12-01',
        contactInfo: 'two@campus.edu',
      });
    expect(item2Res.statusCode).toBe(201);
    const item2Id = item2Res.body.item._id;

    // Browse newest first
    const listRes = await request(app).get('/api/items');
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.items).toHaveLength(2);
    expect(listRes.body.items[0]._id).toBe(item2Id);

    // Filter by type, category, location, search
    const filtered = await request(app).get(
      '/api/items?type=lost&category=electronics&location=lib&search=Casio'
    );
    expect(filtered.statusCode).toBe(200);
    expect(filtered.body.items).toHaveLength(1);
    expect(filtered.body.items[0]._id).toBe(item1Id);

    // My Posts returns only logged-in user's items
    const mineRes = await request(app)
      .get('/api/items/mine')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(mineRes.statusCode).toBe(200);
    expect(mineRes.body.items).toHaveLength(1);

    // Non-owner cannot edit
    const forbiddenEdit = await request(app)
      .put(`/api/items/${item1Id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ title: 'Hacked Title' });
    expect(forbiddenEdit.statusCode).toBe(403);

    // Owner can edit
    const editRes = await request(app)
      .put(`/api/items/${item1Id}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Casio fx-991EX Calculator' });
    expect(editRes.statusCode).toBe(200);
    expect(editRes.body.item.title).toBe('Casio fx-991EX Calculator');

    // Owner marks resolved -> hidden from default view, shown when includeResolved=true
    const resolveRes = await request(app)
      .patch(`/api/items/${item1Id}/resolve`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({});
    expect(resolveRes.statusCode).toBe(200);
    expect(resolveRes.body.item.status).toBe('resolved');

    const defaultList = await request(app).get('/api/items');
    expect(defaultList.body.items).toHaveLength(1);

    const allList = await request(app).get('/api/items?includeResolved=true');
    expect(allList.body.items).toHaveLength(2);

    // Non-owner student cannot delete
    const forbiddenDelete = await request(app)
      .delete(`/api/items/${item1Id}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(forbiddenDelete.statusCode).toBe(403);

    // Admin can delete any post
    const adminDelete = await request(app)
      .delete(`/api/items/${item1Id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminDelete.statusCode).toBe(200);

    // Owner can delete own post
    const ownerDelete = await request(app)
      .delete(`/api/items/${item2Id}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(ownerDelete.statusCode).toBe(200);
  });

  test('POST /api/upload returns 503 when Cloudinary is not configured', async () => {
    const res = await request(app)
      .post('/api/upload')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.statusCode).toBe(503);
  });
});
