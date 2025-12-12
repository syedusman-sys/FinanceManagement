const mongoose = require('mongoose');

const salaryPaymentSchema = new mongoose.Schema({
  employeeId: { type: String, required: true },
  employeeName: String,
  month: { type: String, required: true },
  year: { type: Number, required: true },
  baseSalary: { type: Number, required: true },
  totalDays: { type: Number, default: 0 },
  absentDays: { type: Number, default: 0 },
  halfDays: { type: Number, default: 0 },
  deduction: { type: Number, default: 0 },
  adjustments: [{
    description: String,
    amount: Number,
    type: { type: String, enum: ['add', 'subtract'] }
  }],
  amount: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['CASH','BANK_TRANSFER','UPI','CARD'], default: 'BANK_TRANSFER' },
  paidDate: { type: Date, default: Date.now },
  paidBy: String,
  notes: String
}, { timestamps: true });

salaryPaymentSchema.index({ employeeId: 1, month: 1, year: 1 });

module.exports = mongoose.model('SalaryPayment', salaryPaymentSchema);
