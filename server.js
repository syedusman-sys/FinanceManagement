require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const auth = require('./middleware/auth');
const adjustments = require('./routes/adjustments');
const fees = require('./routes/fees');
const employees = require('./routes/employees');
const attendance = require('./routes/attendance');
const Invoice = require('./models/Invoice');

const app = express();

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? 'https://yourdomain.com' : 'http://localhost:3000',
  credentials: true
}));

// Use express built-in parsers instead of deprecated bodyParser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB with proper error handling
const MONGO_URI = process.env.MONGO_URI;
console.log('Connecting to MongoDB...');
if (!MONGO_URI) {
  console.error('MONGO_URI not found in environment variables');
  process.exit(1);
}

mongoose.connect(MONGO_URI, {
  serverSelectionTimeoutMS: 5000
})
  .then(() => {
    console.log('✓ Connected to MongoDB successfully');
    seedData();
  })
  .catch(err => {
    console.error('✗ MongoDB connection failed:', err.message);
    console.log('Possible issues:');
    console.log('1. Check if your IP is whitelisted in MongoDB Atlas');
    console.log('2. Verify username/password in .env file');
    console.log('3. Check network connectivity');
  });

// Seed sample invoice with error handling
async function seedData(){
  try {
    const count = await Invoice.countDocuments();
    if (count === 0){
      await Invoice.create({ 
        studentId: 'S1',
        invoiceNumber: 'INV-2025-001',
        issuedDate: new Date(),
        dueDate: new Date(Date.now() + 30*24*60*60*1000),
        items: [{
          feeItemCode: 'TUITION',
          title: 'Tuition Fee',
          amount: 30000,
          taxPercent: 0,
          taxAmount: 0,
          finalAmount: 30000
        }],
        subtotal: 30000,
        totalTax: 0,
        totalConcession: 0,
        totalAmount: 30000,
        balanceDue: 30000,
        total: 30000,
        balance: 30000,
        status: 'ISSUED'
      });
      console.log('Seeded sample invoice');
    }
  } catch (err) {
    console.error('Seeding error:', err.message);
  }
}

app.get('/', (req, res) => {
  res.send('API is running...');
});

// Protected routes
app.use('/api/adjustments', auth, adjustments);
app.use('/api/fees', auth, fees);
app.use('/api/employees', auth, employees);
app.use('/api/attendance', auth, attendance);

// Get invoices with error handling
app.get('/api/invoices', auth, async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database not connected' });
    }
    const invoices = await Invoice.find();
    res.json(invoices);
  } catch (err) {
    console.error('Error fetching invoices:', err);
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));