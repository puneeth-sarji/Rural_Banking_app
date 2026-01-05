const User = require('../models/User');
const { logAuditEvent } = require('../utils/auditLogger');

// Generate unique account number (format: RB + timestamp + random 6 digits)
function generateAccountNumber() {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    return `RB${timestamp}${random}`;
}

// Enhanced Signup with Aadhar and KYC details
async function signup(req, res) {
    try {
        const {
            name, pin, aadharNumber, mobileNumber, email,
            address, city, state, pincode
        } = req.body;

        if (!name || !pin) {
            return res.status(400).json({ message: 'Name and PIN are required' });
        }

        // Validate PIN length (4-6 digits)
        if (!/^\d{4,6}$/.test(pin)) {
            return res.status(400).json({ message: 'PIN must be 4-6 digits' });
        }

        // Validate Aadhar if provided (12 digits)
        if (aadharNumber && !/^\d{12}$/.test(aadharNumber.replace(/\s/g, ''))) {
            return res.status(400).json({ message: 'Aadhar must be 12 digits' });
        }

        // Check if user exists by name
        const existing = await User.findOne({ name: name.trim() });
        if (existing) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Check if Aadhar is already registered
        if (aadharNumber) {
            const aadharExists = await User.findOne({ aadharNumber });
            if (aadharExists) {
                return res.status(400).json({ message: 'Aadhar number already registered' });
            }
        }

        // Generate unique account number
        let accountNumber = generateAccountNumber();
        let accountExists = await User.findOne({ accountNumber });
        while (accountExists) {
            accountNumber = generateAccountNumber();
            accountExists = await User.findOne({ accountNumber });
        }

        const user = await User.create({
            name: name.trim(),
            pin,
            accountNumber,
            aadharNumber: aadharNumber || null,
            mobileNumber: mobileNumber || null,
            email: email || null,
            address: address || null,
            city: city || null,
            state: state || null,
            pincode: pincode || null,
            balance: 1000,
            kycStatus: aadharNumber ? 'pending' : 'pending'
        });

        // Log audit event
        await logAuditEvent(user._id, 'signup', 'success', {
            aadharProvided: !!aadharNumber,
            kycStatus: user.kycStatus
        });

        return res.status(201).json({
            message: 'Signup successful',
            user: {
                id: user._id,
                name: user.name,
                accountNumber: user.accountNumber,
                aadharNumber: user.aadharNumber ? '****' + user.aadharNumber.slice(-4) : null,
                mobileNumber: user.mobileNumber,
                email: user.email,
                balance: user.balance,
                kycStatus: user.kycStatus
            },
        });
    } catch (err) {
        console.error('Signup error', err);
        return res.status(500).json({ message: 'Server error' });
    }
}

// Login: validate name and pin with account lockout protection
async function login(req, res) {
    try {
        const { name, pin } = req.body;
        if (!name || !pin) {
            return res.status(400).json({ message: 'Name and PIN are required' });
        }

        const user = await User.findOne({ name: name.trim() });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Check if account is locked
        if (user.isAccountLocked()) {
            await logAuditEvent(user._id, 'login', 'failed', {
                errorMessage: 'Account locked'
            });
            return res.status(403).json({
                message: 'Account locked due to too many failed login attempts. Try again later.'
            });
        }

        // Compare PIN using bcrypt
        const pinMatch = await user.comparePIN(pin);
        if (!pinMatch) {
            // Increment failed login attempts
            user.failedLoginAttempts += 1;

            // Lock account after 5 failed attempts for 15 minutes
            if (user.failedLoginAttempts >= 5) {
                user.lockoutUntil = new Date(Date.now() + 15 * 60 * 1000);
                await user.save();
                await logAuditEvent(user._id, 'account_lock', 'success', {
                    reason: 'Too many failed login attempts'
                });
                return res.status(403).json({
                    message: 'Account locked due to too many failed login attempts. Try again in 15 minutes.'
                });
            }

            await user.save();
            await logAuditEvent(user._id, 'login', 'failed', {
                errorMessage: 'Invalid PIN'
            });
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Reset failed login attempts on successful login
        user.failedLoginAttempts = 0;
        user.lockoutUntil = null;
        await user.save();

        // Log successful login
        await logAuditEvent(user._id, 'login', 'success');

        return res.json({
            message: 'Login successful',
            user: {
                id: user._id,
                name: user.name,
                accountNumber: user.accountNumber,
                balance: user.balance,
                kycStatus: user.kycStatus,
                accountStatus: user.accountStatus
            }
        });
    } catch (err) {
        console.error('Login error', err);
        return res.status(500).json({ message: 'Server error' });
    }
}

// Get full user details (safe: excludes PIN)
async function getUserDetails(req, res) {
    try {
        const { id } = req.params;
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        const createdAtIST = user.createdAt ? new Date(user.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : null;
        const updatedAtIST = user.updatedAt ? new Date(user.updatedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : null;
        return res.json({
            user: {
                id: user._id,
                name: user.name,
                accountNumber: user.accountNumber,
                balance: user.balance,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
                createdAtIST,
                updatedAtIST,
            },
        });
    } catch (err) {
        console.error('Get user details error', err);
        return res.status(500).json({ message: 'Server error' });
    }
}

// List all users (safe: excludes PIN)
async function listUsers(req, res) {
    try {
        const users = await User.find({});
        return res.json({
            users: users.map((u) => ({
                id: u._id,
                name: u.name,
                accountNumber: u.accountNumber,
                balance: u.balance,
                createdAt: u.createdAt,
                updatedAt: u.updatedAt,
                createdAtIST: u.createdAt ? new Date(u.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : null,
                updatedAtIST: u.updatedAt ? new Date(u.updatedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : null,
            })),
        });
    } catch (err) {
        console.error('List users error', err);
        return res.status(500).json({ message: 'Server error' });
    }
}

// Lookup user by account number
async function getUserByAccountNumber(req, res) {
    try {
        const { accountNumber } = req.params;
        if (!accountNumber) {
            return res.status(400).json({ message: 'Account number is required' });
        }

        const user = await User.findOne({ accountNumber: accountNumber.trim().toUpperCase() });
        if (!user) {
            return res.status(404).json({ message: 'Account not found' });
        }

        return res.json({
            user: {
                id: user._id,
                name: user.name,
                accountNumber: user.accountNumber,
                balance: user.balance,
            },
        });
    } catch (err) {
        console.error('Get user by account number error', err);
        return res.status(500).json({ message: 'Server error' });
    }
}

// Get audit trail for user
async function getAuditTrail(req, res) {
    try {
        const { id } = req.params;
        const { limit = 50, skip = 0 } = req.query;
        const { getAuditTrail: getAuditLogs } = require('../utils/auditLogger');

        const { logs, total } = await getAuditLogs(id, parseInt(limit), parseInt(skip));

        return res.json({
            auditTrail: logs,
            total,
            limit: parseInt(limit),
            skip: parseInt(skip)
        });
    } catch (err) {
        console.error('Get audit trail error', err);
        return res.status(500).json({ message: 'Server error' });
    }
}

module.exports = { signup, login, getUserDetails, listUsers, getUserByAccountNumber, getAuditTrail };
