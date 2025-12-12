const mongoose = require('mongoose');

const ledgerSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  date: { type: Date, default: Date.now },
  type: { type: String, enum: ['DEBIT','CREDIT'], required: true },
  account: { type: String, required: true },
  referenceType: String,
  referenceId: mongoose.Schema.Types.ObjectId,
  amount: { type: Number, required: true },
  balanceAfter: Number,
  metadata: mongoose.Schema.Types.Mixed
}, { timestamps: true });

ledgerSchema.index({ date: -1 });
ledgerSchema.index({ schoolId: 1, date: -1 });
ledgerSchema.index({ referenceType: 1, referenceId: 1 });

module.exports = mongoose.model('LedgerEntry', ledgerSchema);
