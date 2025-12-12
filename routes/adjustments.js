const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Adjustment = require('../models/Adjustment');
const Invoice = require('../models/Invoice');

// Input validation helper
const validateAdjustmentInput = (body) => {
  const errors = [];
  
  if (!body.studentId) errors.push('studentId is required');
  if (!body.invoiceId || !mongoose.Types.ObjectId.isValid(body.invoiceId)) {
    errors.push('Valid invoiceId is required');
  }
  if (!['discount', 'waiver', 'late_fee', 'fine'].includes(body.type)) {
    errors.push('type must be one of: discount, waiver, late_fee, fine');
  }
  if (!['fixed', 'percentage'].includes(body.mode)) {
    errors.push('mode must be either fixed or percentage');
  }
  if (body.mode === 'fixed' && (!body.amount || body.amount <= 0)) {
    errors.push('amount must be greater than 0 for fixed mode');
  }
  if (body.mode === 'percentage' && (!body.percentage || body.percentage <= 0 || body.percentage > 100)) {
    errors.push('percentage must be between 0 and 100');
  }
  if (!body.reason || body.reason.trim().length < 5) {
    errors.push('reason must be at least 5 characters');
  }
  
  return errors;
};

// Create adjustment
router.post('/', async (req, res) => {
  try {
    // Validate input
    const validationErrors = validateAdjustmentInput(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: validationErrors });
    }

    // Check if invoice exists
    const invoice = await Invoice.findById(req.body.invoiceId);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const adj = new Adjustment({
      studentId: req.body.studentId,
      amount: req.body.amount || 0,
      type: req.body.type,
      mode: req.body.mode,
      invoiceId: req.body.invoiceId,
      percentage: req.body.percentage || 0,
      reason: req.body.reason.trim(),
      effectiveDate: req.body.effectiveDate || new Date(),
      createdBy: req.user.id,
      status: 'approved'
    });

    await adj.save();
    res.status(201).json(adj);
  } catch (err) {
    console.error('Error creating adjustment:', err);
    res.status(500).json({ error: 'Failed to create adjustment' });
  }
});

// Apply adjustment (idempotent)
router.post('/:id/apply', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid adjustment ID' });
    }

    const adj = await Adjustment.findById(req.params.id);
    if (!adj) {
      return res.status(404).json({ error: 'Adjustment not found' });
    }
    
    if (adj.status === 'applied') {
      return res.json({ ok: true, message: 'Already applied' });
    }

    // Get invoice once and reuse
    const invoice = await Invoice.findById(adj.invoiceId);
    if (!invoice) {
      return res.status(404).json({ error: 'Associated invoice not found' });
    }

    // Compute amount
    let computed = adj.amount || 0;
    if (adj.mode === 'percentage') {
      computed = (adj.percentage / 100) * invoice.total;
    }

    // discount/waiver = negative; late_fee/fine = positive
    const change = ['discount', 'waiver'].includes(adj.type) ? -Math.abs(computed) : Math.abs(computed);

    // Update invoice balance
    invoice.balance = (invoice.balance || invoice.total) + change;
    await invoice.save();

    // Update adjustment status
    adj.status = 'applied';
    await adj.save();

    res.json({ ok: true, appliedAmount: change, adjustment: adj });
  } catch (err) {
    console.error('Error applying adjustment:', err);
    res.status(500).json({ error: 'Failed to apply adjustment' });
  }
});

// List adjustments
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    const skip = (page - 1) * limit;

    const adjustments = await Adjustment.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json(adjustments);
  } catch (err) {
    console.error('Error fetching adjustments:', err);
    res.status(500).json({ error: 'Failed to fetch adjustments' });
  }
});

module.exports = router;