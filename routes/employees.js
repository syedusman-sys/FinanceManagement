const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');
const SalaryPayment = require('../models/SalaryPayment');

// Get employee summary by category
router.get('/summary', async (req, res) => {
  try {
    const summary = await Employee.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 }, totalSalary: { $sum: '$salary' } } },
      { $sort: { _id: 1 } }
    ]);
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get employees by category
router.get('/category/:category', async (req, res) => {
  try {
    const employees = await Employee.find({ 
      category: req.params.category,
      isActive: true 
    }).sort({ name: 1 });
    res.json(employees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all employees
router.get('/', async (req, res) => {
  try {
    const employees = await Employee.find({ isActive: true }).sort({ category: 1, name: 1 });
    res.json(employees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Preview salary calculation
router.post('/preview-salary', async (req, res) => {
  try {
    const { employeeId, month, year } = req.body;

    const employee = await Employee.findOne({ employeeId });
    if (!employee) return res.status(404).json({ error: 'Employee not found' });

    // Calculate attendance deductions
    const Attendance = require('../models/Attendance');
    const monthIndex = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].indexOf(month);
    
    const startDate = new Date(year, monthIndex, 1);
    const endDate = new Date(year, monthIndex + 1, 0);
    const daysInMonth = endDate.getDate();
    
    const attendanceRecords = await Attendance.find({
      employeeId,
      date: { $gte: startDate, $lte: endDate }
    });

    const presentDays = attendanceRecords.filter(r => r.status === 'Present' || r.status === 'Leave').length;
    const weekendDays = attendanceRecords.filter(r => r.status === 'Weekend').length;
    const absentDays = attendanceRecords.filter(r => r.status === 'Absent').length;
    const halfDays = attendanceRecords.filter(r => r.status === 'Half Day').length;
    const recordedDays = attendanceRecords.length;
    const missingDays = daysInMonth - recordedDays;
    const totalAbsent = absentDays + missingDays;
    
    const baseSalary = employee.salary;
    const perDaySalary = baseSalary / 30;
    const deduction = (totalAbsent * perDaySalary) + (halfDays * perDaySalary * 0.5);

    res.json({
      employee,
      baseSalary,
      totalDays: daysInMonth,
      presentDays,
      weekendDays,
      absentDays: totalAbsent,
      halfDays,
      deduction,
      calculatedAmount: baseSalary - deduction
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Pay salary
router.post('/pay-salary', async (req, res) => {
  try {
    const { employeeId, month, year, paymentMethod, adjustments } = req.body;

    const employee = await Employee.findOne({ employeeId });
    if (!employee) return res.status(404).json({ error: 'Employee not found' });

    // Check if already paid for this month
    const existing = await SalaryPayment.findOne({ employeeId, month, year });
    if (existing) {
      return res.status(400).json({ error: 'Salary already paid for this month' });
    }

    // Calculate attendance deductions
    const Attendance = require('../models/Attendance');
    const monthIndex = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].indexOf(month);
    
    const startDate = new Date(year, monthIndex, 1);
    const endDate = new Date(year, monthIndex + 1, 0);
    const daysInMonth = endDate.getDate();
    
    const attendanceRecords = await Attendance.find({
      employeeId,
      date: { $gte: startDate, $lte: endDate }
    });

    const presentDays = attendanceRecords.filter(r => r.status === 'Present' || r.status === 'Leave').length;
    const weekendDays = attendanceRecords.filter(r => r.status === 'Weekend').length;
    const absentDays = attendanceRecords.filter(r => r.status === 'Absent').length;
    const halfDays = attendanceRecords.filter(r => r.status === 'Half Day').length;
    const recordedDays = attendanceRecords.length;
    const missingDays = daysInMonth - recordedDays;
    const totalAbsent = absentDays + missingDays;
    
    const baseSalary = employee.salary;
    const perDaySalary = baseSalary / 30;
    const deduction = (totalAbsent * perDaySalary) + (halfDays * perDaySalary * 0.5);
    let finalAmount = baseSalary - deduction;

    // Apply adjustments
    const adjustmentsList = [];
    if (adjustments && adjustments.length > 0) {
      adjustments.forEach(adj => {
        if (adj.amount > 0) {
          if (adj.type === 'add') {
            finalAmount += adj.amount;
          } else {
            finalAmount -= adj.amount;
          }
          adjustmentsList.push(adj);
        }
      });
    }

    finalAmount = Math.max(0, finalAmount);

    // Create salary payment
    const payment = await SalaryPayment.create({
      employeeId,
      employeeName: employee.name,
      month,
      year,
      baseSalary: baseSalary || 0,
      totalDays: daysInMonth || 30,
      absentDays: totalAbsent || 0,
      halfDays: halfDays || 0,
      deduction: deduction || 0,
      adjustments: adjustmentsList,
      amount: finalAmount || baseSalary,
      paymentMethod,
      paidDate: new Date(),
      paidBy: req.user.id
    });

    // Update employee last paid salary
    employee.lastPaidSalary = {
      month,
      year,
      amount: finalAmount,
      paidDate: new Date()
    };
    await employee.save();

    res.json({ success: true, payment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get salary history
router.get('/:employeeId/salary-history', async (req, res) => {
  try {
    const history = await SalaryPayment.find({ 
      employeeId: req.params.employeeId 
    }).sort({ year: -1, month: -1 }).limit(12);
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get salary slip
router.get('/salary-slip/:paymentId', async (req, res) => {
  try {
    const payment = await SalaryPayment.findById(req.params.paymentId);
    if (!payment) return res.status(404).json({ error: 'Payment not found' });

    const Employee = require('../models/Employee');
    const employee = await Employee.findOne({ employeeId: payment.employeeId });
    
    res.json({ payment, employee });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
