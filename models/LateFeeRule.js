const mongoose = require('mongoose');

const lateFeeRuleSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
  name: String,
  applyAfterDays: { type: Number, default: 1 },
  calculationType: { type: String, enum: ['FLAT','PERCENTAGE'], default: 'FLAT' },
  amount: { type: Number, required: true },
  capAmount: Number,
  recurring: { type: Boolean, default: false }
}, { timestamps: true });

lateFeeRuleSchema.index({ schoolId: 1, applyAfterDays: 1 });

module.exports = mongoose.model('LateFeeRule', lateFeeRuleSchema);
