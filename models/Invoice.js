const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema({
  feeItemCode: String,
  title: String,
  amount: Number,
  taxPercent: Number,
  taxAmount: Number,
  finalAmount: Number
}, { _id: false });

const concessionSchema = new mongoose.Schema({
  type: { type: String, enum: ['DISCOUNT','SCHOLARSHIP','COUPON','MANUAL'], default: 'MANUAL' },
  code: String,
  description: String,
  amount: Number,
  percent: Number
}, { _id: false });

const invoiceSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', index: true },
  studentId: { type: String, required: true, trim: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  invoiceNumber: { type: String, required: true, unique: true },
  reference: String,
  period: { from: Date, to: Date },
  dueDate: Date,
  issuedDate: { type: Date, default: Date.now },
  items: [invoiceItemSchema],
  subtotal: Number,
  totalTax: Number,
  concessions: [concessionSchema],
  totalConcession: { type: Number, default: 0 },
  totalAmount: Number,
  balanceDue: { type: Number, default: 0 },
  // Legacy fields for backward compatibility
  total: Number,
  balance: Number,
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['DRAFT','ISSUED','PARTIAL','PAID','OVERDUE','CANCELLED','REFUNDED'], default: 'DRAFT' },
  metadata: mongoose.Schema.Types.Mixed
}, { timestamps: true });

invoiceSchema.index({ studentId: 1, invoiceNumber: 1 });
invoiceSchema.index({ status: 1, dueDate: 1 });
invoiceSchema.index({ schoolId: 1, status: 1, dueDate: 1 });

module.exports = mongoose.model('Invoice', invoiceSchema);