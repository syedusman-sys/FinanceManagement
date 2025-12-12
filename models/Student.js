const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  rollNumber: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  class: { type: String, required: true },
  section: { type: String, required: true },
  fatherName: String,
  motherName: String,
  contactNumber: String,
  email: String,
  address: String,
  admissionDate: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

studentSchema.index({ class: 1, section: 1, rollNumber: 1 });
studentSchema.index({ rollNumber: 1 });

module.exports = mongoose.model('Student', studentSchema);
