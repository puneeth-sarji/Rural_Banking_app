✅ **Comprehensive Audit Trail**

- Every login/logout tracked
- All account modifications logged
- Transaction approvals and timestamps
- Failed transaction attempts
- KYC updates tracked
- Document uploads logged
- Account lock/unlock events
- Password/PIN change history
- Interest calculations logged
- Overdraft usage tracked

## Database Models (MongoDB Collections)

### 1. **User Collection** - Complete User Profiles

```
{
  name, accountNumber, pin (hashed),
  balance, overdraftLimit,
  aadharNumber, aadharVerified,
  mobileNumber, email,
  address, city, state, pincode,
  documents: [{ type, fileName, fileUrl, uploadedAt, verified }],
  kycStatus: pending/verified/rejected,
  accountStatus: active/inactive/suspended,
  savingsRate, lastInterestCalculated,
  failedLoginAttempts, lockoutUntil,
  createdAt, updatedAt (IST timestamps)
}
```

### 2. **Transaction Collection** - All Transactions

```
{
  transactionId (unique), userId,
  fromUserId, fromName, fromAccountNumber, fromBalance,
  toUserId, toName, toAccountNumber, toBalance,
  type: transfer/bill/credit/debit/interest/overdraft,
  amount, charges, netAmount,
  merchant, billNumber, merchantCategory,
  status: pending/confirmed/failed/cancelled,
  date, dateIST, completedAt,
  note, referenceNumber, confirmationToken,
  ipAddress, deviceInfo, approvedBy, approvalTime
}
```

### 3. **AuditLog Collection** - Complete Activity Trail

```
{
  userId, action (20+ types),
  status: success/failed/pending,
  details: { transactionId, recipientId, amount, oldValue, newValue, errorMessage },
  timestamp, timestampIST,
  ipAddress, userAgent, deviceInfo
}
```

### 4. **BankStatement Collection** - Monthly Statements

```
{
  userId, statementPeriod: { startDate, endDate },
  transactions: [transaction IDs],
  totalDebit, totalCredit,
  openingBalance, closingBalance,
  interestEarned,
  month, year, pdf_url,
  generatedAt (IST)
}
```

### 5. **Beneficiary Collection** - Saved Recipients

```
{
  userId, beneficiaryName, beneficiaryAccountNumber,
  beneficiaryBankName,
  relationshipType: self/family/friend/business/other,
  isVerified, lastTransactionDate,
  totalTransactionAmount, transferCount,
  remarks, addedAt (IST)
}
```

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Register with KYC details
- `POST /api/auth/login` - Login with name + PIN
- `GET /api/auth/users` - List all users (safe data)
- `GET /api/auth/users/:id` - Get user details
- `GET /api/auth/account/:accountNumber` - Lookup by account number
- `GET /api/auth/audit/:id` - Get user audit trail

### Transactions

- `GET /api/transactions/balance/:userId` - Get current balance
- `POST /api/transactions/transfer` - Transfer money (name or account#)
- `GET /api/transactions/mini-statement/:userId` - Last 5 transactions
- `GET /api/transactions/all/:userId` - All transactions
- `GET /api/transactions/:transactionId` - Specific transaction details

## Security Features

✅ PIN hashing with bcryptjs (10 salt rounds)
✅ Account lockout (5 failures → 15-min lock)
✅ Session timeout (30 minutes)
✅ Rate limiting (Auth: 10/15min, Transactions: 30/min)
✅ Input validation & sanitization
✅ Security headers (X-Content-Type-Options, X-Frame-Options, X-XSS-Protection)
✅ Aadhar validation (12 digits)
✅ Transaction reversal on errors
✅ Complete audit trail for compliance

## Tech Stack

**Frontend**: HTML5, CSS3, Vanilla JavaScript
**Backend**: Node.js, Express.js
**Database**: MongoDB with Mongoose ODM
**Testing**: Jest, Supertest
**Security**: bcryptjs, express-rate-limit, express-validator
**Timestamps**: UTC + IST conversion for all dates

## Quick Start

```bash
npm install          # Install dependencies
npm start            # Start production server (http://localhost:3000)
npm run dev          # Start development server with nodemon (http://localhost:3000)
npm test             # Run unit tests
```

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (running on localhost:27017)
- npm or yarn

## Environment Setup

Create a `.env` file in the root directory:

```
MONGO_URI=mongodb://localhost:27017/DTLAB1
NODE_ENV=development
PORT=3000
```

## Running the Application

1. Start MongoDB: `brew services start mongodb-community@8.0` (on macOS)
2. Install dependencies: `npm install`
3. Start the server: `npm start`
4. Open `http://localhost:3000` in your browser

The application serves static frontend files and provides REST APIs for banking operations.

## Test User Accounts

- Name: `john doe` | PIN: `1234` | Aadhar: `123456789012`
- Name: `jane smith` | PIN: `5678` | Aadhar: `987654321098`
