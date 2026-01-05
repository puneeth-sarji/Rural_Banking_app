const express = require('express');
const router = express.Router();
const { signup, login, getUserDetails, listUsers, getUserByAccountNumber, getAuditTrail } = require('../controllers/authController');
const {
    authLimiter,
    validateSignup,
    validateLogin,
    handleValidationErrors,
} = require('../middleware/security');

// POST /api/auth/signup - with rate limiting and validation
router.post('/signup', authLimiter, validateSignup, handleValidationErrors, signup);

// POST /api/auth/login - with rate limiting and validation
router.post('/login', authLimiter, validateLogin, handleValidationErrors, login);

// GET /api/auth/users -> list users (safe fields)
router.get('/users', listUsers);

// GET /api/auth/users/:id -> single user details (safe fields)
router.get('/users/:id', getUserDetails);

// GET /api/auth/account/:accountNumber -> lookup user by account number
router.get('/account/:accountNumber', getUserByAccountNumber);

// GET /api/auth/audit/:id -> get audit trail for user
router.get('/audit/:id', getAuditTrail);

module.exports = router;