const mongoose = require('mongoose');

const AdjustmentSchema = new mongoose.Schema({
  adjustmentId: {
    type: String,
    unique: true,
    sparse: true
  },
  studentId: {
    type: String,
    required: [true, 'Student ID is required'],
    trim: true
  },
  invoiceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Invoice',
    required: [true, 'Invoice ID is required']
  },
  createdBy: {
    type: String,
    required: [true, 'Created by is required']
  },
  type: {
    type: String,
    required: [true, 'Type is required'],
    enum: {
      values: ['discount', 'waiver', 'late_fee', 'fine', 'reversal'],
      message: 'Type must be one of: discount, waiver, late_fee, fine, reversal'
    }
  },
  mode: {
    type: String,
    required: [true, 'Mode is required'],
    enum: {
      values: ['fixed', 'percentage'],
      message: 'Mode must be either fixed or percentage'
    }
  },
  amount: {
    type: Number,
    min: [0, 'Amount cannot be negative'],
    validate: {
      validator: function(value) {
        return this.mode !== 'fixed' || (value && value > 0);
      },
      message: 'Amount is required and must be greater than 0 for fixed mode'
    }
  },
  percentage: {
    type: Number,
    min: [0, 'Percentage cannot be negative'],
    max: [100, 'Percentage cannot exceed 100'],
    validate: {
      validator: function(value) {
        return this.mode !== 'percentage' || (value && value > 0 && value <= 100);
      },
      message: 'Percentage is required and must be between 0 and 100 for percentage mode'
    }
  },
  reason: {
    type: String,
    required: [true, 'Reason is required'],
    trim: true,
    minlength: [5, 'Reason must be at least 5 characters']
  },
  effectiveDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: {
      values: ['pending', 'approved', 'applied', 'rejected'],
      message: 'Status must be one of: pending, approved, applied, rejected'
    },
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for performance
AdjustmentSchema.index({ studentId: 1 });
AdjustmentSchema.index({ invoiceId: 1 });
AdjustmentSchema.index({ createdAt: -1 });
AdjustmentSchema.index({ status: 1 });

module.exports = mongoose.model('Adjustment', AdjustmentSchema);