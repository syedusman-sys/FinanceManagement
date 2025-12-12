const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  employeeId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  category: { 
    type: String, 
    required: true,
    enum: ['Teacher', 'Receptionist', 'Lab Assistant', 'Librarian', 'Security Guard', 'Driver', 'PA', 'Technician']
  },
  email: String,
  contactNumber: String,
  address: String,
  joiningDate: { type: Date, default: Date.now },
  salary: { type: Number, required: true },
  lastPaidSalary: {
    month: String,
    year: Number,
    amount: Number,
    paidDate: Date
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

employeeSchema.index({ category: 1 });
employeeSchema.index({ employeeId: 1 });

module.exports = mongoose.model('Employee', employeeSchema);
