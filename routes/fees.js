const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');

// Get fee summary
router.get('/summary', async (req, res) => {
  try {
    const totalCollected = await Invoice.aggregate([
      { $match: { status: 'PAID' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    const totalPending = await Invoice.aggregate([
      { $match: { status: { $in: ['ISSUED', 'PARTIAL', 'OVERDUE'] } } },
      { $group: { _id: null, total: { $sum: '$balanceDue' } } }
    ]);

    const totalStudents = await Student.countDocuments({ isActive: true });
    const paidCount = await Invoice.countDocuments({ status: 'PAID' });
    const pendingCount = await Invoice.countDocuments({ status: { $in: ['ISSUED', 'PARTIAL', 'OVERDUE'] } });

    res.json({
      totalCollected: totalCollected[0]?.total || 0,
      totalPending: totalPending[0]?.total || 0,
      totalStudents,
      paidCount,
      pendingCount
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Search students with filters
router.get('/students/search', async (req, res) => {
  try {
    const { class: cls, section, rollNumber } = req.query;
    const filter = {};
    
    if (cls) filter.class = cls;
    if (section) filter.section = section;
    if (rollNumber) filter.rollNumber = new RegExp(rollNumber, 'i');

    const students = await Student.find(filter).limit(100);
    
    const studentIds = students.map(s => s.rollNumber);
    const invoices = await Invoice.find({ studentId: { $in: studentIds } });
    
    const invoiceMap = {};
    invoices.forEach(inv => {
      invoiceMap[inv.studentId] = inv;
    });

    const result = students.map(student => ({
      ...student.toObject(),
      invoice: invoiceMap[student.rollNumber] || null
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get student details with invoice
router.get('/students/:rollNumber', async (req, res) => {
  try {
    const student = await Student.findOne({ rollNumber: req.params.rollNumber });
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const invoice = await Invoice.findOne({ studentId: student.rollNumber });
    
    res.json({ student, invoice });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Process payment
router.post('/payment', async (req, res) => {
  try {
    const { invoiceId, adjustments, paymentMethod } = req.body;

    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

    let finalAmount = invoice.balanceDue;
    
    // Apply adjustments
    if (adjustments && adjustments.length > 0) {
      adjustments.forEach(adj => {
        if (adj.value > 0) {
          const adjustmentAmount = adj.type === 'percentage'
            ? (invoice.balanceDue * adj.value / 100)
            : Number(adj.value);
          
          if (adj.operation === 'subtract') {
            finalAmount -= adjustmentAmount;
            invoice.concessions.push({
              type: 'MANUAL',
              description: adj.name,
              amount: adjustmentAmount,
              percent: adj.type === 'percentage' ? adj.value : 0
            });
            invoice.totalConcession = (invoice.totalConcession || 0) + adjustmentAmount;
          } else {
            finalAmount += adjustmentAmount;
            invoice.items.push({
              feeItemCode: 'ADJUSTMENT',
              title: adj.name,
              amount: adjustmentAmount,
              taxPercent: 0,
              taxAmount: 0,
              finalAmount: adjustmentAmount
            });
          }
        }
      });
    }

    // Create payment
    const payment = await Payment.create({
      invoiceId: invoice._id,
      studentId: invoice.studentId,
      amount: Math.max(0, finalAmount),
      paymentMethod,
      status: 'SUCCESS',
      paidAt: new Date(),
      createdBy: req.user.id
    });

    // Update invoice totals
    invoice.totalAmount = finalAmount;
    invoice.balanceDue = 0;
    invoice.balance = 0;
    invoice.status = 'PAID';
    await invoice.save();

    res.json({ success: true, payment, invoice });
  } catch (err) {
    console.error('Payment error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
