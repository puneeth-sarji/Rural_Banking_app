// Unit tests for authentication controller
const request = require('supertest');
const mongoose = require('mongoose');
const User = require('../models/User');

// Mock setup
let apiUrl = 'http://localhost:3000/api';
let userId, testUser;

describe('Authentication API Tests', () => {

    beforeAll(async () => {
        // Connect to test database
        await mongoose.connect('mongodb://localhost:27017/rural_bank_test', {
            serverSelectionTimeoutMS: 5000,
        });
    });

    afterAll(async () => {
        // Clean up and disconnect
        await User.deleteMany({});
        await mongoose.disconnect();
    });

    describe('POST /api/auth/signup', () => {
        test('Should create a new user with valid credentials', async () => {
            const res = await request(apiUrl)
                .post('/auth/signup')
                .send({
                    name: 'John Doe',
                    pin: '1234'
                });

            expect(res.status).toBe(201);
            expect(res.body.message).toBe('Signup successful');
            expect(res.body.user).toHaveProperty('id');
            expect(res.body.user.name).toBe('John Doe');
            expect(res.body.user.balance).toBe(1000);

            userId = res.body.user.id;
            testUser = res.body.user;
        });

        test('Should reject signup with invalid PIN (too short)', async () => {
            const res = await request(apiUrl)
                .post('/auth/signup')
                .send({
                    name: 'Jane Doe',
                    pin: '123'
                });

            expect(res.status).toBe(400);
            expect(res.body.message).toContain('PIN must be 4-6 digits');
        });

        test('Should reject duplicate user registration', async () => {
            const res = await request(apiUrl)
                .post('/auth/signup')
                .send({
                    name: 'John Doe',
                    pin: '5678'
                });

            expect(res.status).toBe(400);
            expect(res.body.message).toBe('User already exists');
        });

        test('Should reject signup with missing fields', async () => {
            const res = await request(apiUrl)
                .post('/auth/signup')
                .send({
                    name: 'Jane Doe'
                    // Missing PIN
                });

            expect(res.status).toBe(400);
        });
    });

    describe('POST /api/auth/login', () => {
        test('Should successfully login with correct credentials', async () => {
            const res = await request(apiUrl)
                .post('/auth/login')
                .send({
                    name: 'John Doe',
                    pin: '1234'
                });

            expect(res.status).toBe(200);
            expect(res.body.message).toBe('Login successful');
            expect(res.body.user).toHaveProperty('id');
            expect(res.body.user.balance).toBe(1000);
        });

        test('Should reject login with incorrect PIN', async () => {
            const res = await request(apiUrl)
                .post('/auth/login')
                .send({
                    name: 'John Doe',
                    pin: '9999'
                });

            expect(res.status).toBe(401);
            expect(res.body.message).toBe('Invalid credentials');
        });

        test('Should reject login for non-existent user', async () => {
            const res = await request(apiUrl)
                .post('/auth/login')
                .send({
                    name: 'Non Existent',
                    pin: '1234'
                });

            expect(res.status).toBe(401);
            expect(res.body.message).toBe('Invalid credentials');
        });
    });

    describe('GET /api/auth/users/:id', () => {
        test('Should retrieve user details without exposing PIN', async () => {
            const res = await request(apiUrl)
                .get(`/auth/users/${userId}`);

            expect(res.status).toBe(200);
            expect(res.body.user).toHaveProperty('id');
            expect(res.body.user).toHaveProperty('name');
            expect(res.body.user).toHaveProperty('balance');
            expect(res.body.user).not.toHaveProperty('pin');
        });

        test('Should return 404 for non-existent user', async () => {
            const fakeId = new mongoose.Types.ObjectId();
            const res = await request(apiUrl)
                .get(`/auth/users/${fakeId}`);

            expect(res.status).toBe(404);
            expect(res.body.message).toBe('User not found');
        });
    });

    describe('GET /api/auth/users', () => {
        test('Should list all users without exposing PINs', async () => {
            const res = await request(apiUrl)
                .get('/auth/users');

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.users)).toBe(true);
            res.body.users.forEach(user => {
                expect(user).not.toHaveProperty('pin');
                expect(user).toHaveProperty('name');
                expect(user).toHaveProperty('balance');
            });
        });
    });
});
