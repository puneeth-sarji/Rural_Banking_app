const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');

// Rate limit middleware for authentication endpoints (strict)
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 requests per windowMs
    message: 'Too many login/signup attempts, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});

// Rate limit middleware for transaction endpoints (moderate)
const transactionLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 30, // Limit each IP to 30 requests per minute
    message: 'Too many transactions, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});

// Input sanitization and validation for signup
const validateSignup = [
    body('name')
        .trim()
        .notEmpty().withMessage('Name is required')
        .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters')
        .matches(/^[a-zA-Z\s]+$/).withMessage('Name can only contain letters and spaces'),
    body('pin')
        .notEmpty().withMessage('PIN is required')
        .matches(/^\d{4,6}$/).withMessage('PIN must be 4-6 digits'),
    // Optional KYC fields
    body('aadharNumber')
        .optional()
        .custom(value => {
            if (value && !/^\d{12}$/.test(value.replace(/\s/g, ''))) {
                throw new Error('Aadhar must be 12 digits');
            }
            return true;
        }),
    body('mobileNumber')
        .optional()
        .trim()
        .matches(/^\d{10}$/).withMessage('Mobile must be 10 digits'),
    body('email')
        .optional()
        .trim()
        .isEmail().withMessage('Invalid email format'),
    body('address')
        .optional()
        .trim()
        .isLength({ max: 200 }).withMessage('Address cannot exceed 200 characters'),
    body('city')
        .optional()
        .trim()
        .isLength({ max: 50 }).withMessage('City cannot exceed 50 characters'),
    body('state')
        .optional()
        .trim()
        .isLength({ max: 50 }).withMessage('State cannot exceed 50 characters'),
    body('pincode')
        .optional()
        .trim()
        .matches(/^\d{6}$/).withMessage('Pincode must be 6 digits'),
];

// Input validation for login
const validateLogin = [
    body('name')
        .trim()
        .notEmpty().withMessage('Name is required'),
    body('pin')
        .notEmpty().withMessage('PIN is required')
        .matches(/^\d{4,6}$/).withMessage('PIN must be 4-6 digits'),
];

// Input validation for transfer
const validateTransfer = [
    body('userId')
        .notEmpty().withMessage('User ID is required')
        .isMongoId().withMessage('Invalid user ID'),
    body('type')
        .notEmpty().withMessage('Transaction type is required')
        .isIn(['transfer', 'bill']).withMessage('Invalid transaction type'),
    body('amount')
        .notEmpty().withMessage('Amount is required')
        .isFloat({ min: 1 }).withMessage('Amount must be greater than 0'),
    body('recipientName')
        .optional()
        .trim(),
    body('recipientAccountNumber')
        .optional()
        .trim(),
    body('merchant')
        .optional()
        .trim(),
    body('note')
        .optional()
        .trim(),
];

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: 'Validation failed',
            errors: errors.array().map(err => ({ field: err.param, message: err.msg }))
        });
    }
    next();
};

module.exports = {
    authLimiter,
    transactionLimiter,
    validateSignup,
    validateLogin,
    validateTransfer,
    handleValidationErrors,
};
