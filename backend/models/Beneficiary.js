const mongoose = require('mongoose');

const beneficiarySchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        beneficiaryName: { type: String, required: true, trim: true },
        beneficiaryAccountNumber: String,
        beneficiaryBankName: String,
        relationshipType: {
            type: String,
            enum: ['self', 'family', 'friend', 'business', 'other'],
            default: 'other'
        },
        isVerified: { type: Boolean, default: false },
        lastTransactionDate: Date,
        totalTransactionAmount: { type: Number, default: 0 },
        transferCount: { type: Number, default: 0 },
        addedAt: { type: Date, default: Date.now },
        addedAtIST: String,
        remarks: String
    },
    { timestamps: true }
);

// Index for faster queries
beneficiarySchema.index({ userId: 1, isVerified: 1 });

module.exports = mongoose.model('Beneficiary', beneficiarySchema);
