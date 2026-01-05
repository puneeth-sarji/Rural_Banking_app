const AuditLog = require('../models/AuditLog');

async function logAuditEvent(userId, action, status = 'success', details = {}, ipAddress = '', deviceInfo = '') {
    try {
        const timestamp = new Date();
        const timestampIST = timestamp.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

        const auditLog = new AuditLog({
            userId,
            action,
            status,
            details,
            timestamp,
            timestampIST,
            ipAddress,
            deviceInfo
        });

        await auditLog.save();
        console.log(`✓ Audit log created: ${action} by user ${userId}`);
        return auditLog;
    } catch (err) {
        console.error('Error creating audit log:', err);
    }
}

async function getAuditTrail(userId, limit = 50, skip = 0) {
    try {
        const logs = await AuditLog.find({ userId })
            .sort({ timestamp: -1 })
            .limit(limit)
            .skip(skip)
            .lean();

        const total = await AuditLog.countDocuments({ userId });

        return { logs, total };
    } catch (err) {
        console.error('Error fetching audit trail:', err);
        return { logs: [], total: 0 };
    }
}

module.exports = { logAuditEvent, getAuditTrail };
