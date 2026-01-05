const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        transactionId: { type: String, unique: true, required: true }, // Unique transaction ID

        // Sender Details
        fromUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        fromName: { type: String, trim: true },
        fromAccountNumber: String,
        fromBalance: Number,

        // Receiver Details
        toUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        toName: { type: String, trim: true },
        toAccountNumber: String,
        toBalance: Number,

        // Transaction Details
        type: { type: String, enum: ['transfer', 'bill', 'credit', 'debit', 'interest', 'overdraft'], required: true },
        amount: { type: Number, required: true, min: 1 },
        charges: { type: Number, default: 0 },
        netAmount: { type: Number, required: true },

        // Merchant/Biller Info
        merchant: { type: String },
        merchantCategory: String,
        billNumber: String,

        // Status & Timestamps
        status: { type: String, enum: ['pending', 'confirmed', 'failed', 'cancelled'], default: 'confirmed' },
        date: { type: Date, default: Date.now },
        dateIST: String,
        completedAt: Date,
        completedAtIST: String,

        // Additional Info
        note: { type: String },
        referenceNumber: String,
        confirmationToken: String,
        confirmationExpiresAt: Date,

        // Audit Trail
        ipAddress: String,
        deviceInfo: String,
        approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        approvalTime: Date
    },
    { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
);

// Generate unique transaction ID
transactionSchema.pre('save', async function (next) {
    if (!this.transactionId) {
        const timestamp = Date.now().toString();
        const random = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
        this.transactionId = `TXN${timestamp}${random}`;
    }

    // Set IST timestamps
    const now = new Date();
    const ist = now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    this.dateIST = ist;
    if (this.completedAt) {
        this.completedAtIST = new Date(this.completedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    }

    next();
});

// Index for faster queries
transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ transactionId: 1 });
transactionSchema.index({ fromUserId: 1, toUserId: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
