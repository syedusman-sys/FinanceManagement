require('dotenv').config();
const mongoose = require('mongoose');
const Employee = require('./models/Employee');

const MONGO_URI = process.env.MONGO_URI;

const categories = {
  'Teacher': { count: 20, salaryRange: [30000, 50000] },
  'Receptionist': { count: 3, salaryRange: [15000, 20000] },
  'Lab Assistant': { count: 5, salaryRange: [18000, 25000] },
  'Librarian': { count: 2, salaryRange: [20000, 28000] },
  'Security Guard': { count: 8, salaryRange: [12000, 18000] },
  'Driver': { count: 6, salaryRange: [15000, 22000] },
  'PA': { count: 3, salaryRange: [25000, 35000] },
  'Technician': { count: 3, salaryRange: [20000, 30000] }
};

const firstNames = ['Rajesh', 'Priya', 'Amit', 'Sneha', 'Vikram', 'Anjali', 'Suresh', 'Kavita', 'Rahul', 'Deepa', 'Arun', 'Meera', 'Kiran', 'Pooja', 'Manoj', 'Divya', 'Sanjay', 'Rekha', 'Nitin', 'Swati'];
const lastNames = ['Kumar', 'Sharma', 'Patel', 'Singh', 'Reddy', 'Gupta', 'Verma', 'Joshi', 'Nair', 'Mehta'];

async function seedEmployees() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    await Employee.deleteMany({});
    console.log('Cleared existing employees');

    const employees = [];
    let empCounter = 1;

    for (const [category, config] of Object.entries(categories)) {
      for (let i = 0; i < config.count; i++) {
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        const salary = Math.floor(Math.random() * (config.salaryRange[1] - config.salaryRange[0]) + config.salaryRange[0]);
        
        const employee = {
          employeeId: `EMP${String(empCounter++).padStart(3, '0')}`,
          name: `${firstName} ${lastName}`,
          category,
          email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@school.com`,
          contactNumber: `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`,
          address: `${Math.floor(Math.random() * 100) + 1}, Street ${Math.floor(Math.random() * 50) + 1}, City`,
          joiningDate: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
          salary,
          isActive: true
        };
        
        employees.push(employee);
      }
    }

    await Employee.insertMany(employees);
    console.log(`✓ Seeded ${employees.length} employees`);
    
    mongoose.connection.close();
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seedEmployees();
