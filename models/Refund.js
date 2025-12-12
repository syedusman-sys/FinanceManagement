const mongoose = require('mongoose');

const refundSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment', required: true },
  invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' },
  amount: { type: Number, required: true },
  reason: String,
  status: { type: String, enum: ['REQUESTED','PROCESSING','COMPLETED','FAILED'], default: 'REQUESTED' },
  refundRef: String,
  processedAt: Date,
  processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

refundSchema.index({ schoolId: 1, status: 1 });
refundSchema.index({ paymentId: 1 });

module.exports = mongoose.model('Refund', refundSchema);
