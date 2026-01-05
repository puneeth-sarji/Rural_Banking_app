const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { logAuditEvent } = require('../utils/auditLogger');

// Get current balance
async function getBalance(req, res) {
    try {
        const { userId } = req.params;
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        await logAuditEvent(userId, 'balance_check', 'success');

        return res.json({ balance: user.balance });
    } catch (err) {
        console.error('Get balance error', err);
        return res.status(500).json({ message: 'Server error' });
    }
}

// Enhanced Make a transfer or bill payment with audit logging
async function makeTransfer(req, res) {
    try {
        const { userId, type, amount, recipientName, recipientAccountNumber, merchant, note } = req.body;
        if (!userId || !type || !amount) {
            return res.status(400).json({ message: 'userId, type, and amount are required' });
        }
        if (!['transfer', 'bill'].includes(type)) {
            return res.status(400).json({ message: 'Invalid type' });
        }
        const numericAmount = Number(amount);
        if (Number.isNaN(numericAmount) || numericAmount <= 0) {
            return res.status(400).json({ message: 'Invalid amount' });
        }
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });
        if (user.balance < numericAmount) {
            await logAuditEvent(userId, type, 'failed', {
                errorMessage: 'Insufficient balance'
            });
            return res.status(400).json({ message: 'Insufficient balance' });
        }

        // Store balance before transaction
        const fromBalance = user.balance;

        // Debit sender
        user.balance -= numericAmount;
        await user.save();

        let debitRecord;
        if (type === 'transfer' && (recipientName || recipientAccountNumber)) {
            let recipient;
            // Support both recipient name and account number
            if (recipientAccountNumber) {
                recipient = await User.findOne({ accountNumber: recipientAccountNumber.trim().toUpperCase() });
            } else if (recipientName) {
                recipient = await User.findOne({ name: recipientName.trim() });
            }

            if (!recipient) {
                // Revert transaction on error
                user.balance = fromBalance;
                await user.save();
                await logAuditEvent(userId, type, 'failed', {
                    errorMessage: 'Recipient not found'
                });
                return res.status(400).json({ message: 'Recipient not found' });
            }

            const toBalance = recipient.balance;
            recipient.balance += numericAmount;
            await recipient.save();

            // Write enriched details: from/to ids and names
            const now = new Date();
            const dateIST = now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
            debitRecord = await Transaction.create({
                userId: user._id,
                transactionId: `TXN${Date.now()}${Math.floor(Math.random() * 100000)}`,
                fromUserId: user._id,
                fromName: user.name,
                fromAccountNumber: user.accountNumber,
                fromBalance: fromBalance,
                toUserId: recipient._id,
                toName: recipient.name,
                toAccountNumber: recipient.accountNumber,
                toBalance: toBalance,
                type: 'transfer',
                amount: numericAmount,
                netAmount: numericAmount,
                date: now,
                dateIST,
                note,
                status: 'confirmed'
            });

            // Log audit event
            await logAuditEvent(userId, 'transfer', 'success', {
                transactionId: debitRecord.transactionId,
                recipientId: recipient._id,
                recipientName: recipient.name,
                amount: numericAmount
            });
        } else if (type === 'bill') {
            const now = new Date();
            const dateIST = now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
            debitRecord = await Transaction.create({
                userId: user._id,
                transactionId: `TXN${Date.now()}${Math.floor(Math.random() * 100000)}`,
                fromUserId: user._id,
                fromName: user.name,
                fromAccountNumber: user.accountNumber,
                fromBalance: fromBalance,
                type: 'bill',
                amount: numericAmount,
                netAmount: numericAmount,
                date: now,
                dateIST,
                merchant: merchant || 'Biller',
                note,
                status: 'confirmed'
            });

            // Log audit event
            await logAuditEvent(userId, 'bill_payment', 'success', {
                transactionId: debitRecord.transactionId,
                merchant: merchant,
                amount: numericAmount
            });
        } else {
            // Backward compatibility
            const now = new Date();
            const dateIST = now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
            debitRecord = await Transaction.create({
                userId: user._id,
                transactionId: `TXN${Date.now()}${Math.floor(Math.random() * 100000)}`,
                fromUserId: user._id,
                fromName: user.name,
                fromAccountNumber: user.accountNumber,
                fromBalance: fromBalance,
                type,
                amount: numericAmount,
                netAmount: numericAmount,
                date: now,
                dateIST,
                note,
                status: 'confirmed'
            });
        }

        return res.status(201).json({
            message: 'Transaction successful',
            receipt: {
                transactionId: debitRecord.transactionId,
                userId: user._id,
                type: debitRecord.type,
                amount: debitRecord.amount,
                date: debitRecord.date,
                dateIST: debitRecord.dateIST,
                balanceAfter: user.balance,
                from: { id: debitRecord.fromUserId || user._id, name: debitRecord.fromName || user.name },
                to: debitRecord.toUserId ? { id: debitRecord.toUserId, name: debitRecord.toName || null } : null,
                merchant: debitRecord.merchant || null,
                note: debitRecord.note || null,
            },
        });
    } catch (err) {
        console.error('Transfer error', err);
        return res.status(500).json({ message: 'Server error' });
    }
}

// Get last 5 transactions
async function getMiniStatement(req, res) {
    try {
        const { userId } = req.params;
        const userObjectId = new mongoose.Types.ObjectId(userId);
        const query = { $or: [{ userId: userObjectId }, { toUserId: userObjectId }] };
        const transactions = await Transaction.find(query).sort({ date: -1 }).limit(5);
        return res.json({
            transactions: transactions.map((t) => ({
                _id: t._id,
                transactionId: t.transactionId,
                userId: t.userId,
                type: t.type,
                amount: t.amount,
                charges: t.charges || 0,
                netAmount: t.netAmount,
                date: t.date,
                dateIST: t.dateIST,
                status: t.status,
                fromUserId: t.fromUserId || null,
                fromName: t.fromName || null,
                fromAccountNumber: t.fromAccountNumber || null,
                toUserId: t.toUserId || null,
                toName: t.toName || null,
                toAccountNumber: t.toAccountNumber || null,
                merchant: t.merchant || null,
                note: t.note || null,
            })),
        });
    } catch (err) {
        console.error('Statement error', err);
        return res.status(500).json({ message: 'Server error' });
    }
}

// Get all transactions for a user
async function getAllTransactions(req, res) {
    try {
        const { userId } = req.params;
        const userObjectId = new mongoose.Types.ObjectId(userId);
        const transactions = await Transaction.find({
            $or: [{ userId: userObjectId }, { toUserId: userObjectId }]
        }).sort({ date: -1 });
        return res.json({
            transactions: transactions.map((t) => ({
                _id: t._id,
                transactionId: t.transactionId,
                userId: t.userId,
                type: t.type,
                amount: t.amount,
                charges: t.charges || 0,
                netAmount: t.netAmount,
                date: t.date,
                dateIST: t.dateIST,
                status: t.status,
                fromUserId: t.fromUserId || null,
                fromName: t.fromName || null,
                fromAccountNumber: t.fromAccountNumber || null,
                toUserId: t.toUserId || null,
                toName: t.toName || null,
                toAccountNumber: t.toAccountNumber || null,
                merchant: t.merchant || null,
                note: t.note || null,
            })),
        });
    } catch (err) {
        console.error('Get all transactions error', err);
        return res.status(500).json({ message: 'Server error' });
    }
}

// Get specific transaction by ID
async function getTransactionById(req, res) {
    try {
        const { transactionId } = req.params;
        // Case-insensitive search using regex
        const transaction = await Transaction.findOne({ transactionId: new RegExp(`^${transactionId}$`, 'i') });
        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }
        return res.json({
            transaction: {
                _id: transaction._id,
                transactionId: transaction.transactionId,
                userId: transaction.userId,
                type: transaction.type,
                amount: transaction.amount,
                charges: transaction.charges || 0,
                netAmount: transaction.netAmount,
                date: transaction.date,
                dateIST: transaction.dateIST,
                completedAt: transaction.completedAt,
                status: transaction.status,
                fromUserId: transaction.fromUserId || null,
                fromName: transaction.fromName || null,
                fromAccountNumber: transaction.fromAccountNumber || null,
                fromBalance: transaction.fromBalance || null,
                toUserId: transaction.toUserId || null,
                toName: transaction.toName || null,
                toAccountNumber: transaction.toAccountNumber || null,
                toBalance: transaction.toBalance || null,
                merchant: transaction.merchant || null,
                billNumber: transaction.billNumber || null,
                note: transaction.note || null,
                referenceNumber: transaction.referenceNumber || null,
            },
        });
    } catch (err) {
        console.error('Get transaction by ID error', err);
        return res.status(500).json({ message: 'Server error' });
    }
}

module.exports = { getBalance, makeTransfer, getMiniStatement, getAllTransactions, getTransactionById };
