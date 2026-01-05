# API Documentation

## Base URL
`http://localhost:3000/api`

## Authentication Endpoints

### POST /api/auth/signup
Register a new user with KYC details.

**Request Body:**
```json
{
  "name": "John Doe",
  "accountNumber": "1234567890",
  "pin": "1234",
  "aadharNumber": "123456789012",
  "mobileNumber": "9876543210",
  "email": "john@example.com",
  "address": "123 Main St",
  "city": "Mumbai",
  "state": "Maharashtra",
  "pincode": "400001"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": { ...user object }
}
```

### POST /api/auth/login
Authenticate user with name and PIN.

**Request Body:**
```json
{
  "name": "John Doe",
  "pin": "1234"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user": { ...user object },
  "token": "jwt_token"
}
```

### GET /api/auth/users
Get list of all users (safe data only).

### GET /api/auth/users/:id
Get detailed user information.

### GET /api/auth/account/:accountNumber
Lookup user by account number.

### GET /api/auth/audit/:id
Get audit trail for a user.

## Transaction Endpoints

### GET /api/transactions/balance/:userId
Get current balance for user.

**Response:**
```json
{
  "balance": 5000.00,
  "overdraftLimit": 1000.00
}
```

### POST /api/transactions/transfer
Transfer money between accounts.

**Request Body:**
```json
{
  "fromUserId": "user_id",
  "toAccountNumber": "9876543210",
  "amount": 1000.00,
  "note": "Payment for services"
}
```

**Response:**
```json
{
  "message": "Transfer successful",
  "transaction": { ...transaction object }
}
```

### GET /api/transactions/mini-statement/:userId
Get last 5 transactions.

### GET /api/transactions/all/:userId
Get all transactions for user.

### GET /api/transactions/:transactionId
Get specific transaction details.

## Error Responses
All endpoints return errors in this format:
```json
{
  "message": "Error description",
  "error": "Detailed error"
}
```

## Rate Limiting
- Authentication: 10 requests per 15 minutes
- Transactions: 30 requests per minute

## Authentication
Include JWT token in Authorization header for protected routes:
```
Authorization: Bearer <token>
```
