const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', index: true },
  invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', required: true, index: true },
  studentId: { type: String, required: true, index: true },
  amount: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'INR' },
  paymentMethod: { type: String, enum: ['CASH','BANK_TRANSFER','UPI','CARD','WALLET','PAY_GATEWAY'], required: true },
  paymentRef: { type: String, index: true },
  status: { type: String, enum: ['PENDING','SUCCESS','FAILED','REFUNDED'], default: 'PENDING' },
  paidAt: Date,
  gatewayResponse: mongoose.Schema.Types.Mixed,
  createdBy: { type: String },
  notes: String
}, { timestamps: true });

paymentSchema.index({ paymentRef: 1 });
paymentSchema.index({ schoolId: 1, status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
