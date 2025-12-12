const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');

// Get grouped attendance by employee
router.get('/grouped', async (req, res) => {
  try {
    const { startDate, endDate, category } = req.query;
    
    const filter = {};
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    } else {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      filter.date = { $gte: thirtyDaysAgo };
    }

    const pipeline = [
      { $match: filter },
      {
        $group: {
          _id: '$employeeId',
          employeeName: { $first: '$employeeName' },
          records: { $push: '$$ROOT' }
        }
      },
      { $sort: { employeeName: 1 } }
    ];

    let grouped = await Attendance.aggregate(pipeline);

    // Add category from Employee model
    const Employee = require('../models/Employee');
    const employeeIds = grouped.map(g => g._id);
    const employees = await Employee.find({ employeeId: { $in: employeeIds } });
    
    const employeeMap = {};
    employees.forEach(emp => {
      employeeMap[emp.employeeId] = emp.category;
    });

    grouped = grouped.map(g => ({
      employeeId: g._id,
      employeeName: g.employeeName,
      category: employeeMap[g._id],
      records: g.records
    }));

    // Filter by category if specified
    if (category) {
      grouped = grouped.filter(g => g.category === category);
    }

    res.json(grouped);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get attendance with date filter
router.get('/', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const filter = {};
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    } else {
      // Default: last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      filter.date = { $gte: thirtyDaysAgo };
    }

    const attendance = await Attendance.find(filter)
      .sort({ date: -1, employeeName: 1 });

    res.json(attendance);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get attendance summary
router.get('/summary', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const filter = {};
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    } else {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      filter.date = { $gte: thirtyDaysAgo };
    }

    const summary = await Attendance.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update leave status
router.patch('/:id/leave-status', async (req, res) => {
  try {
    const { leaveStatus, approvedBy } = req.body;
    
    const attendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      { leaveStatus, approvedBy },
      { new: true }
    );

    if (!attendance) {
      return res.status(404).json({ error: 'Attendance record not found' });
    }

    res.json(attendance);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
