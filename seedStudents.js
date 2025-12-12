require('dotenv').config();
const mongoose = require('mongoose');
const Student = require('./models/Student');
const Invoice = require('./models/Invoice');

const MONGO_URI = process.env.MONGO_URI;

const classes = ['5', '6', '7', '8', '9', '10'];
const sections = ['A', 'B'];
const firstNames = ['Aarav', 'Vivaan', 'Aditya', 'Arjun', 'Sai', 'Ananya', 'Diya', 'Isha', 'Priya', 'Riya'];
const lastNames = ['Sharma', 'Verma', 'Patel', 'Kumar', 'Singh', 'Reddy', 'Gupta', 'Joshi', 'Mehta', 'Nair'];

async function seedData() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    await Student.deleteMany({});
    await Invoice.deleteMany({});
    console.log('Cleared existing data');

    const students = [];
    const invoices = [];
    let invoiceCounter = 1;

    for (const cls of classes) {
      for (const section of sections) {
        for (let i = 1; i <= 5; i++) {
          const rollNumber = `${cls}${section}${String(i).padStart(3, '0')}`;
          const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
          const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
          
          const student = {
            rollNumber,
            name: `${firstName} ${lastName}`,
            class: cls,
            section,
            fatherName: `Mr. ${lastName}`,
            motherName: `Mrs. ${lastName}`,
            contactNumber: `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`,
            email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@school.com`,
            address: `${Math.floor(Math.random() * 100) + 1}, Street ${Math.floor(Math.random() * 50) + 1}, City`,
            admissionDate: new Date(2024, 3, 1)
          };
          students.push(student);

          // Create invoice for each student
          const baseFee = 25000 + (parseInt(cls) * 1000);
          const isPaid = Math.random() > 0.4; // 60% paid, 40% unpaid
          const dueDate = new Date(2025, 3, 30);
          
          const invoice = {
            studentId: rollNumber,
            invoiceNumber: `INV-2025-${String(invoiceCounter++).padStart(4, '0')}`,
            issuedDate: new Date(2025, 3, 1),
            dueDate,
            items: [
              { feeItemCode: 'TUITION', title: 'Tuition Fee', amount: baseFee, taxPercent: 0, taxAmount: 0, finalAmount: baseFee },
              { feeItemCode: 'EXAM', title: 'Exam Fee', amount: 1500, taxPercent: 0, taxAmount: 0, finalAmount: 1500 },
              { feeItemCode: 'LAB', title: 'Lab Fee', amount: 2000, taxPercent: 0, taxAmount: 0, finalAmount: 2000 }
            ],
            subtotal: baseFee + 3500,
            totalTax: 0,
            totalConcession: 0,
            totalAmount: baseFee + 3500,
            balanceDue: isPaid ? 0 : baseFee + 3500,
            total: baseFee + 3500,
            balance: isPaid ? 0 : baseFee + 3500,
            status: isPaid ? 'PAID' : (new Date() > dueDate ? 'OVERDUE' : 'ISSUED'),
            currency: 'INR'
          };
          invoices.push(invoice);
        }
      }
    }

    await Student.insertMany(students);
    await Invoice.insertMany(invoices);

    console.log(`✓ Seeded ${students.length} students`);
    console.log(`✓ Seeded ${invoices.length} invoices`);
    
    mongoose.connection.close();
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seedData();
