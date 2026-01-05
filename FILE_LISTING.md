# File Listing

## Project Structure

```
banking-app/
├── API_DOCUMENTATION.md          # Comprehensive API documentation
├── DEPLOYMENT_GUIDE.md           # Production deployment instructions
├── ENHANCEMENT_SUMMARY.md        # Recent updates and future plans
├── FILE_LISTING.md              # This file - project structure
├── PROJECT_SUMMARY.md           # High-level project overview
├── QUICK_START.md               # Quick setup guide
├── README.md                    # Main project documentation
├── package.json                 # Node.js dependencies and scripts
├── .env                         # Environment variables (not in git)
├── backend/
│   ├── server.js                # Main Express server
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   └── transactionController.js # Transaction handling
│   ├── middleware/
│   │   └── security.js          # Security middleware
│   ├── models/
│   │   ├── AuditLog.js          # Audit log schema
│   │   ├── BankStatement.js     # Statement schema
│   │   ├── Beneficiary.js       # Beneficiary schema
│   │   ├── Transaction.js       # Transaction schema
│   │   └── User.js              # User schema
│   ├── routes/
│   │   ├── authRoutes.js        # Auth API routes
│   │   └── transactionRoutes.js # Transaction API routes
│   ├── tests/
│   │   ├── auth.test.js         # Auth tests
│   │   └── transaction.test.js  # Transaction tests
│   └── utils/
│       └── auditLogger.js       # Audit logging utility
└── frontend/
    ├── about.html               # About page
    ├── accessibility.css        # Accessibility styles
    ├── contact.html             # Contact page
    ├── dashboard.html           # User dashboard
    ├── index.html               # Homepage
    ├── languages.js             # Multi-language support
    ├── login.html               # Login page
    ├── receipt.html             # Transaction receipt
    ├── script.js                # Main JavaScript
    ├── style.css                # Main styles
    └── transaction.html         # Transaction page
```

## File Descriptions

### Documentation Files
- **README.md**: Main project documentation with features, setup, and usage
- **QUICK_START.md**: Concise setup guide for developers
- **PROJECT_SUMMARY.md**: High-level overview of the application
- **API_DOCUMENTATION.md**: Detailed API endpoint documentation
- **DEPLOYMENT_GUIDE.md**: Production deployment instructions
- **ENHANCEMENT_SUMMARY.md**: Recent changes and future plans
- **FILE_LISTING.md**: This file - complete project structure

### Backend Files
- **server.js**: Express server setup, middleware, routes, database connection
- **controllers/**: Business logic for auth and transactions
- **models/**: MongoDB schemas with validation
- **routes/**: API route definitions
- **middleware/**: Security and validation middleware
- **utils/**: Helper functions and utilities
- **tests/**: Unit and integration tests

### Frontend Files
- **index.html**: Landing page with navigation and hero section
- **login.html**: User authentication page
- **dashboard.html**: User account overview
- **transaction.html**: Money transfer interface
- **about.html**: Information about the application
- **contact.html**: Contact information
- **receipt.html**: Transaction confirmation page
- **style.css**: Main stylesheet
- **accessibility.css**: Accessibility enhancements
- **script.js**: Frontend logic and API calls
- **languages.js**: Multi-language translations

### Configuration Files
- **package.json**: Dependencies, scripts, and project metadata
- **.env**: Environment variables (MongoDB URI, port, etc.)

## Key Files to Review
1. **README.md** - Start here for project overview
2. **QUICK_START.md** - For immediate setup
3. **server.js** - Backend entry point
4. **script.js** - Frontend logic
5. **User.js** - Database schema
6. **authController.js** - Authentication logic
7. **transactionController.js** - Transaction logic

## File Counts
- Total files: 28
- Documentation: 7
- Backend: 13
- Frontend: 8
- Configuration: 2
