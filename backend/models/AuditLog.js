const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        action: {
            type: String,
            enum: [
                'signup', 'login', 'logout', 'pin_change',
                'transfer', 'bill_payment', 'balance_check',
                'document_upload', 'kyc_update', 'profile_update',
                'account_lock', 'account_unlock', 'interest_credited',
                'overdraft_used', 'overdraft_repaid'
            ],
            required: true
        },
        status: { type: String, enum: ['success', 'failed', 'pending'], default: 'success' },
        details: {
            transactionId: String,
            recipientId: mongoose.Schema.Types.ObjectId,
            recipientName: String,
            amount: Number,
            oldValue: mongoose.Schema.Types.Mixed,
            newValue: mongoose.Schema.Types.Mixed,
            ipAddress: String,
            userAgent: String,
            errorMessage: String
        },
        timestamp: { type: Date, default: Date.now },
        timestampIST: String,
        ipAddress: String,
        deviceInfo: String
    },
    { timestamps: false }
);

// Index for faster queries
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
