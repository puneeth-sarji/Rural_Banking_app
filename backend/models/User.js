const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        accountNumber: { type: String, required: true, unique: true },
        pin: { type: String, required: true }, // Hashed PIN
        balance: { type: Number, required: true, default: 1000 },

        // KYC & Identity Information
        aadharNumber: { type: String, trim: true, sparse: true }, // Aadhar number
        aadharVerified: { type: Boolean, default: false },
        mobileNumber: { type: String, trim: true, sparse: true },
        email: { type: String, trim: true, sparse: true },
        address: { type: String, trim: true },
        city: { type: String, trim: true },
        state: { type: String, trim: true },
        pincode: { type: String, trim: true },

        // Documents
        documents: [{
            type: { type: String, enum: ['aadhar', 'pan', 'license', 'passport', 'other'], default: 'other' },
            fileName: String,
            fileUrl: String,
            uploadedAt: { type: Date, default: Date.now },
            verified: { type: Boolean, default: false }
        }],

        // Account Status
        kycStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
        accountStatus: { type: String, enum: ['active', 'inactive', 'suspended'], default: 'active' },

        // Security
        failedLoginAttempts: { type: Number, default: 0 },
        lockoutUntil: { type: Date, default: null },

        // Additional Features
        overdraftLimit: { type: Number, default: 0 }, // Overdraft facility
        savingsRate: { type: Number, default: 0.05 }, // 5% annual interest
        lastInterestCalculated: { type: Date, default: Date.now },

        // Metadata
        createdAtIST: { type: String },
        updatedAtIST: { type: String },
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now }
    },
    { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
);

// Hash PIN before saving
userSchema.pre('save', async function (next) {
    try {
        // Hash PIN if it's new or modified
        if (this.isModified('pin') && !this.pin.startsWith('$2')) {
            const salt = await bcrypt.genSalt(10);
            this.pin = await bcrypt.hash(this.pin, salt);
        }

        // Maintain IST representations on create/update
        const now = this.isNew ? this.createdAt || new Date() : this.updatedAt || new Date();
        const ist = now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
        if (this.isNew) {
            this.createdAtIST = ist;
        }
        this.updatedAtIST = ist;
        next();
    } catch (e) {
        next(e);
    }
});

// Method to compare PIN with hashed PIN
userSchema.methods.comparePIN = async function (inputPIN) {
    return bcrypt.compare(String(inputPIN), this.pin);
};

// Method to check if account is locked
userSchema.methods.isAccountLocked = function () {
    return this.lockoutUntil && this.lockoutUntil > new Date();
};

module.exports = mongoose.model('User', userSchema);
