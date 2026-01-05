// Unit tests for transaction controller
const request = require('supertest');
const mongoose = require('mongoose');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

let apiUrl = 'http://localhost:3000/api';
let senderId, recipientId, transactionId;

describe('Transaction API Tests', () => {

    beforeAll(async () => {
        await mongoose.connect('mongodb://localhost:27017/rural_bank_test', {
            serverSelectionTimeoutMS: 5000,
        });

        // Create test users
        const sender = await User.create({
            name: 'Sender User',
            pin: '1234',
            balance: 5000
        });
        const recipient = await User.create({
            name: 'Recipient User',
            pin: '5678',
            balance: 1000
        });

        senderId = sender._id;
        recipientId = recipient._id;
    });

    afterAll(async () => {
        await User.deleteMany({});
        await Transaction.deleteMany({});
        await mongoose.disconnect();
    });

    describe('GET /api/transactions/balance/:userId', () => {
        test('Should retrieve user balance', async () => {
            const res = await request(apiUrl)
                .get(`/transactions/balance/${senderId}`);

            expect(res.status).toBe(200);
            expect(res.body).toHaveProperty('balance');
            expect(typeof res.body.balance).toBe('number');
        });

        test('Should return 404 for non-existent user', async () => {
            const fakeId = new mongoose.Types.ObjectId();
            const res = await request(apiUrl)
                .get(`/transactions/balance/${fakeId}`);

            expect(res.status).toBe(404);
            expect(res.body.message).toBe('User not found');
        });
    });

    describe('POST /api/transactions/transfer', () => {
        test('Should create a peer-to-peer transfer', async () => {
            const res = await request(apiUrl)
                .post('/transactions/transfer')
                .send({
                    userId: senderId.toString(),
                    type: 'transfer',
                    amount: 500,
                    recipientName: 'Recipient User'
                });

            expect(res.status).toBe(201);
            expect(res.body.message).toBe('Transaction successful');
            expect(res.body.receipt).toHaveProperty('transactionId');
            expect(res.body.receipt.amount).toBe(500);
            expect(res.body.receipt.type).toBe('transfer');

            transactionId = res.body.receipt.transactionId;
        });

        test('Should create a bill payment', async () => {
            const res = await request(apiUrl)
                .post('/transactions/transfer')
                .send({
                    userId: senderId.toString(),
                    type: 'bill',
                    amount: 200,
                    merchant: 'Electricity Board'
                });

            expect(res.status).toBe(201);
            expect(res.body.receipt.type).toBe('bill');
            expect(res.body.receipt.merchant).toBe('Electricity Board');
        });

        test('Should reject transfer with insufficient balance', async () => {
            const res = await request(apiUrl)
                .post('/transactions/transfer')
                .send({
                    userId: recipientId.toString(),
                    type: 'transfer',
                    amount: 10000,
                    recipientName: 'Sender User'
                });

            expect(res.status).toBe(400);
            expect(res.body.message).toBe('Insufficient balance');
        });

        test('Should reject transfer to non-existent recipient', async () => {
            const res = await request(apiUrl)
                .post('/transactions/transfer')
                .send({
                    userId: senderId.toString(),
                    type: 'transfer',
                    amount: 100,
                    recipientName: 'Non Existent User'
                });

            expect(res.status).toBe(400);
            expect(res.body.message).toBe('Recipient not found');
        });

        test('Should reject invalid transaction type', async () => {
            const res = await request(apiUrl)
                .post('/transactions/transfer')
                .send({
                    userId: senderId.toString(),
                    type: 'invalid',
                    amount: 100,
                    recipientName: 'Recipient User'
                });

            expect(res.status).toBe(400);
        });

        test('Should reject transfer with negative amount', async () => {
            const res = await request(apiUrl)
                .post('/transactions/transfer')
                .send({
                    userId: senderId.toString(),
                    type: 'transfer',
                    amount: -100,
                    recipientName: 'Recipient User'
                });

            expect(res.status).toBe(400);
        });
    });

    describe('GET /api/transactions/statement/:userId', () => {
        test('Should retrieve mini statement (last 5 transactions)', async () => {
            const res = await request(apiUrl)
                .get(`/transactions/statement/${senderId}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.transactions)).toBe(true);
            expect(res.body.transactions.length).toBeLessThanOrEqual(5);
        });
    });

    describe('GET /api/transactions/all/:userId', () => {
        test('Should retrieve all transactions for a user', async () => {
            const res = await request(apiUrl)
                .get(`/transactions/all/${senderId}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.transactions)).toBe(true);
        });
    });

    describe('GET /api/transactions/lookup/:transactionId', () => {
        test('Should retrieve transaction details by ID', async () => {
            const res = await request(apiUrl)
                .get(`/transactions/lookup/${transactionId}`);

            expect(res.status).toBe(200);
            expect(res.body.transaction).toHaveProperty('_id');
            expect(res.body.transaction).toHaveProperty('amount');
            expect(res.body.transaction).toHaveProperty('type');
        });

        test('Should return 404 for non-existent transaction', async () => {
            const fakeId = new mongoose.Types.ObjectId();
            const res = await request(apiUrl)
                .get(`/transactions/lookup/${fakeId}`);

            expect(res.status).toBe(404);
            expect(res.body.message).toBe('Transaction not found');
        });
    });
});
