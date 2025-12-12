require('dotenv').config();
const mongoose = require('mongoose');
const Attendance = require('./models/Attendance');
const Employee = require('./models/Employee');

const MONGO_URI = process.env.MONGO_URI;

async function seedAttendance() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    await Attendance.deleteMany({});
    console.log('Cleared existing attendance');

    const employees = await Employee.find({ isActive: true });
    const attendanceRecords = [];

    // Generate attendance for November 2025 and December 2025
    const months = [
      { year: 2025, month: 10 }, // November (month index 10)
      { year: 2025, month: 11 }  // December (month index 11)
    ];

    months.forEach(({ year, month }) => {
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dayOfWeek = date.getDay();

      employees.forEach(emp => {
        let status, record;
        
        // Check if Sunday (0 = Sunday)
        if (dayOfWeek === 0) {
          status = 'Weekend';
          record = {
            employeeId: emp.employeeId,
            employeeName: emp.name,
            date,
            status
          };
        } else {
          const rand = Math.random();
          
          if (rand < 0.85) {
            status = 'Present';
            record = {
              employeeId: emp.employeeId,
              employeeName: emp.name,
              date,
              status,
              checkIn: '09:00 AM',
              checkOut: '05:00 PM'
            };
          } else if (rand < 0.90) {
            status = 'Half Day';
            record = {
              employeeId: emp.employeeId,
              employeeName: emp.name,
              date,
              status,
              checkIn: '09:00 AM',
              checkOut: '01:00 PM'
            };
          } else if (rand < 0.95) {
            status = 'Leave';
            record = {
              employeeId: emp.employeeId,
              employeeName: emp.name,
              date,
              status,
              leaveType: ['Sick Leave', 'Casual Leave', 'Earned Leave'][Math.floor(Math.random() * 3)],
              leaveReason: ['Medical emergency', 'Personal work', 'Family function'][Math.floor(Math.random() * 3)],
              leaveStatus: ['Approved', 'Pending', 'Rejected'][Math.floor(Math.random() * 3)]
            };
          } else {
            status = 'Absent';
            record = {
              employeeId: emp.employeeId,
              employeeName: emp.name,
              date,
              status
            };
          }
        }

        attendanceRecords.push(record);
      });
      }
    });

    await Attendance.insertMany(attendanceRecords);
    console.log(`✓ Seeded ${attendanceRecords.length} attendance records`);
    
    mongoose.connection.close();
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seedAttendance();
