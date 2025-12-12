const mongoose = require('mongoose');

const feeItemSchema = new mongoose.Schema({
  code: { type: String, required: true },
  title: { type: String, required: true },
  description: String,
  amount: { type: Number, required: true, min: 0 },
  taxable: { type: Boolean, default: false },
  taxPercent: { type: Number, default: 0 }
}, { _id: false });

const installmentRuleSchema = new mongoose.Schema({
  installments: { type: Number, default: 1 },
  breakdown: [{
    amount: Number,
    dueOffsetDays: Number,
    dueDate: Date
  }]
}, { _id: false });

const feeStructureSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true, index: true },
  name: { type: String, required: true },
  description: String,
  applicableFor: {
    level: { type: String },
    class: String,
    section: String
  },
  currency: { type: String, default: 'INR' },
  items: [feeItemSchema],
  schedule: {
    frequency: { type: String, enum: ['ANNUAL','HALF_YEARLY','QUARTERLY','MONTHLY','ONCE'], default: 'ANNUAL' },
    baseDueDay: Number,
    startMonth: Number
  },
  installmentRule: installmentRuleSchema,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

feeStructureSchema.index({ 'applicableFor.class': 1, 'applicableFor.section': 1 });
feeStructureSchema.index({ schoolId: 1, isActive: 1 });

module.exports = mongoose.model('FeeStructure', feeStructureSchema);
