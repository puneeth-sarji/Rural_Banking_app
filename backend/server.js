const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

// Load environment variables
require('dotenv').config();

// Create Express app
const app = express();

// Middleware: enable CORS and JSON body parsing
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));

// Security headers
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
});

// Serve static files from frontend directory (absolute path)
app.use(express.static(path.join(__dirname, '../frontend')));

// Basic health route
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Import routes (will be implemented next)
const authRoutes = require('./routes/authRoutes');
const transactionRoutes = require('./routes/transactionRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    if (err.message.includes('too many')) {
        return res.status(429).json({ message: 'Rate limit exceeded' });
    }
    res.status(500).json({ message: 'Server error' });
});

// Connect to MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/rural_bank';
const PORT = process.env.PORT || 3000;

mongoose
    .connect(MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
    })
    .then(() => {
        console.log('MongoDB connected');
        app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err.message);
        process.exit(1);
    });
