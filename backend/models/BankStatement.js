const mongoose = require('mongoose');

const bankStatementSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        statementPeriod: {
            startDate: Date,
            endDate: Date
        },
        transactions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' }],
        totalDebit: { type: Number, default: 0 },
        totalCredit: { type: Number, default: 0 },
        openingBalance: Number,
        closingBalance: Number,
        interestEarned: { type: Number, default: 0 },
        generatedAt: { type: Date, default: Date.now },
        generatedAtIST: String,
        pdf_url: String,
        month: Number,
        year: Number
    },
    { timestamps: true }
);

// Index for faster queries
bankStatementSchema.index({ userId: 1, year: 1, month: 1 });

module.exports = mongoose.model('BankStatement', bankStatementSchema);
