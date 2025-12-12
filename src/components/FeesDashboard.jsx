import React, { useState, useEffect } from 'react';
import InvoiceModal from './InvoiceModal';

export default function FeesDashboard({ token }) {
  const [filters, setFilters] = useState({ class: '', section: '', rollNumber: '' });
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceStudent, setInvoiceStudent] = useState(null);
  const [paymentData, setPaymentData] = useState({
    adjustments: [],
    paymentMethod: 'CASH'
  });

  const addAdjustment = () => {
    setPaymentData({
      ...paymentData,
      adjustments: [...paymentData.adjustments, { name: '', type: 'percentage', value: '', operation: 'subtract' }]
    });
  };

  const updateAdjustment = (index, field, value) => {
    const newAdjustments = [...paymentData.adjustments];
    newAdjustments[index][field] = value;
    setPaymentData({ ...paymentData, adjustments: newAdjustments });
  };

  const removeAdjustment = (index) => {
    const newAdjustments = paymentData.adjustments.filter((_, i) => i !== index);
    setPaymentData({ ...paymentData, adjustments: newAdjustments });
  };
  const [loading, setLoading] = useState(false);

  const searchStudents = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams(filters);
      const res = await fetch(`http://localhost:5000/api/fees/students/search?${params}`, {
        headers: { Authorization: 'Bearer ' + token }
      });
      const data = await res.json();
      setStudents(data);
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const openPaymentModal = (student) => {
    setSelectedStudent(student);
    setShowPaymentModal(true);
  };

  const calculateFinalAmount = () => {
    if (!selectedStudent?.invoice) return 0;
    let amount = selectedStudent.invoice.balanceDue;
    
    paymentData.adjustments.forEach(adj => {
      if (adj.value && adj.value > 0) {
        const adjustmentAmount = adj.type === 'percentage'
          ? (selectedStudent.invoice.balanceDue * adj.value / 100)
          : Number(adj.value);
        
        if (adj.operation === 'add') {
          amount += adjustmentAmount;
        } else {
          amount -= adjustmentAmount;
        }
      }
    });
    
    return Math.max(0, amount);
  };

  const processPayment = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/fees/payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token
        },
        body: JSON.stringify({
          invoiceId: selectedStudent.invoice._id,
          adjustments: paymentData.adjustments.filter(adj => adj.name && adj.value > 0),
          paymentMethod: paymentData.paymentMethod
        })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Payment failed');
      }
      
      alert('Payment successful!');
      setShowPaymentModal(false);
      setPaymentData({
        adjustments: [],
        paymentMethod: 'CASH'
      });
      searchStudents();
    } catch (err) {
      console.error('Payment error:', err);
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fees-dashboard">
      <h2>Fee Management</h2>
      
      <div className="search-filters">
        <select value={filters.class} onChange={e => setFilters({...filters, class: e.target.value})}>
          <option value="">All Classes</option>
          {['5','6','7','8','9','10'].map(c => <option key={c} value={c}>Class {c}</option>)}
        </select>
        
        <select value={filters.section} onChange={e => setFilters({...filters, section: e.target.value})}>
          <option value="">All Sections</option>
          {['A','B'].map(s => <option key={s} value={s}>Section {s}</option>)}
        </select>
        
        <input
          placeholder="Roll Number"
          value={filters.rollNumber}
          onChange={e => setFilters({...filters, rollNumber: e.target.value})}
        />
        
        <button onClick={searchStudents} disabled={loading}>Search</button>
      </div>

      <div className="students-table">
        <table>
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Name</th>
              <th>Class</th>
              <th>Section</th>
              <th>Total Fee</th>
              <th>Balance</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {students.map(student => (
              <tr key={student.rollNumber}>
                <td>{student.rollNumber}</td>
                <td>{student.name}</td>
                <td>{student.class}</td>
                <td>{student.section}</td>
                <td>₹{student.invoice?.totalAmount || 0}</td>
                <td>₹{student.invoice?.balanceDue || 0}</td>
                <td>
                  <span className={`status-badge ${student.invoice?.status.toLowerCase()}`}>
                    {student.invoice?.status || 'N/A'}
                  </span>
                </td>
                <td>
                  {student.invoice?.status !== 'PAID' ? (
                    <button className="pay-btn" onClick={() => openPaymentModal(student)}>
                      Pay Now
                    </button>
                  ) : (
                    <button className="invoice-btn" onClick={() => {
                      setInvoiceStudent(student);
                      setShowInvoiceModal(true);
                    }}>
                      Generate Invoice
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showPaymentModal && selectedStudent && (
        <div className="modal-overlay" onClick={() => setShowPaymentModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Payment Details</h3>
            
            <div className="student-info">
              <p><strong>Name:</strong> {selectedStudent.name}</p>
              <p><strong>Roll Number:</strong> {selectedStudent.rollNumber}</p>
              <p><strong>Class:</strong> {selectedStudent.class} - {selectedStudent.section}</p>
              <p><strong>Original Amount:</strong> ₹{selectedStudent.invoice.balanceDue}</p>
            </div>

            <div className="payment-adjustments">
              <div className="adjustments-header">
                <h4>Adjustments</h4>
                <button type="button" className="add-adjustment-btn" onClick={addAdjustment}>+ Add Adjustment</button>
              </div>
              
              {paymentData.adjustments.map((adj, index) => (
                <div key={index} className="adjustment-row">
                  <input
                    type="text"
                    placeholder="Name (e.g., Discount, Late Fee, Event Fee)"
                    value={adj.name}
                    onChange={e => updateAdjustment(index, 'name', e.target.value)}
                    className="adj-name"
                  />
                  
                  <select value={adj.type} onChange={e => updateAdjustment(index, 'type', e.target.value)} className="adj-type">
                    <option value="percentage">Percentage</option>
                    <option value="amount">Amount</option>
                  </select>
                  
                  <input
                    type="number"
                    placeholder="Enter value"
                    value={adj.value}
                    onChange={e => updateAdjustment(index, 'value', e.target.value)}
                    className="adj-value"
                  />
                  
                  <select value={adj.operation} onChange={e => updateAdjustment(index, 'operation', e.target.value)} className="adj-operation">
                    <option value="subtract">➖ Subtract</option>
                    <option value="add">➕ Add</option>
                  </select>
                  
                  <button type="button" className="remove-adj-btn" onClick={() => removeAdjustment(index)}>✕</button>
                </div>
              ))}
            </div>

            <div className="payment-method">
              <h4>Payment Method</h4>
              <select value={paymentData.paymentMethod} onChange={e => setPaymentData({...paymentData, paymentMethod: e.target.value})}>
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="UPI">UPI</option>
                <option value="CARD">Card</option>
              </select>
            </div>

            <div className="final-amount">
              <h3>Final Amount: ₹{calculateFinalAmount()}</h3>
            </div>

            <div className="modal-actions">
              <button onClick={() => setShowPaymentModal(false)}>Cancel</button>
              <button 
                className="pay-btn" 
                onClick={processPayment} 
                disabled={loading}
              >
                Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {showInvoiceModal && invoiceStudent && (
        <InvoiceModal
          student={invoiceStudent}
          invoice={invoiceStudent.invoice}
          onClose={() => setShowInvoiceModal(false)}
        />
      )}
    </div>
  );
}
