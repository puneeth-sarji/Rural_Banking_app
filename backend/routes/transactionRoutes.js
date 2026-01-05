const express = require('express');
const router = express.Router();
const {
    getBalance,
    makeTransfer,
    getMiniStatement,
    getAllTransactions,
    getTransactionById,
} = require('../controllers/transactionController');
const {
    transactionLimiter,
    validateTransfer,
    handleValidationErrors,
} = require('../middleware/security');

// GET /api/transactions/balance/:userId
router.get('/balance/:userId', getBalance);

// POST /api/transactions/transfer - with rate limiting and validation
router.post('/transfer', transactionLimiter, validateTransfer, handleValidationErrors, makeTransfer);

// GET /api/transactions/statement/:userId
router.get('/statement/:userId', getMiniStatement);

// GET /api/transactions/all/:userId
router.get('/all/:userId', getAllTransactions);

// GET /api/transactions/lookup/:transactionId
router.get('/lookup/:transactionId', getTransactionById);

module.exports = router;
