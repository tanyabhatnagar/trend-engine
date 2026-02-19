const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectToDatabase = require('./lib/db');

// Import handlers
const productsHandler = require('./api/products/index');
const productDetailHandler = require('./api/products/[id]');
const historyHandler = require('./api/products/[id]/history');
const batchScrapeHandler = require('./api/scrape/batch');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Middleware to mock Vercel's behavior (connecting to DB per request if needed, 
// but our lib/db.js catches it, so we just ensure it's available)
app.use(async (req, res, next) => {
    try {
        await connectToDatabase();
        next();
    } catch (error) {
        console.error('DB Connection Failed', error);
        res.status(500).json({ error: 'Database connection failed' });
    }
});

// Routes - manually mapping Vercel file-based routing to Express
app.all('/api/products', productsHandler);
app.all('/api/products/:id', productDetailHandler);
app.get('/api/products/:id/history', historyHandler);
app.post('/api/scrape/batch', batchScrapeHandler);

app.listen(PORT, () => {
    console.log(`
🚀 Local API Server running at http://localhost:${PORT}
   - POST /api/products
   - GET  /api/products
   - POST /api/scrape/batch
   
💻 Vite Frontend will proxy requests here.
    `);
});
