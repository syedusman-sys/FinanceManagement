import React from 'react';

export default function SalarySlip({ payment, employee, onClose, isPreview = false }) {
  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="salary-slip-modal" onClick={e => e.stopPropagation()}>
        <div id="salary-slip-content" className="salary-slip-content">
          <div className="slip-header">
            <h1>SALARY SLIP{isPreview ? ' - PREVIEW' : ''}</h1>
            <p>School Name</p>
            <p>Address, City, State - PIN</p>
            <hr />
          </div>

          <div className="slip-info">
            <div className="info-row">
              <div><strong>Employee ID:</strong> {employee.employeeId}</div>
              <div><strong>Salary Period:</strong> {payment.month} {payment.year}</div>
            </div>
            <div className="info-row">
              <div><strong>Name:</strong> {employee.name}</div>
              <div><strong>Payment Date:</strong> {new Date(payment.paidDate).toLocaleDateString('en-IN')}</div>
            </div>
            <div className="info-row">
              <div><strong>Category:</strong> {employee.category}</div>
              <div><strong>Payment Method:</strong> {payment.paymentMethod}</div>
            </div>
          </div>

          <div className="slip-details">
            <h3>Salary Details</h3>
            <table className="slip-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Base Salary</td>
                  <td>₹{payment.baseSalary.toLocaleString()}</td>
                </tr>
                <tr className="deduction-section">
                  <td colSpan="2"><strong>Deductions</strong></td>
                </tr>
                <tr>
                  <td>Total Days in Month</td>
                  <td>{payment.totalDays} days</td>
                </tr>
                <tr>
                  <td>Present Days</td>
                  <td>{payment.presentDays || (payment.totalDays - payment.absentDays - payment.halfDays - (payment.weekendDays || 0))} days</td>
                </tr>
                <tr>
                  <td>Weekend Days (Sunday)</td>
                  <td>{payment.weekendDays || 0} days</td>
                </tr>
                <tr>
                  <td>Absent Days</td>
                  <td>{payment.absentDays} days</td>
                </tr>
                <tr>
                  <td>Half Days</td>
                  <td>{payment.halfDays} days</td>
                </tr>
                <tr className="deduction-row">
                  <td>Total Deduction</td>
                  <td>- ₹{payment.deduction.toFixed(2)}</td>
                </tr>
                {payment.adjustments && payment.adjustments.length > 0 && (
                  <>
                    <tr className="deduction-section">
                      <td colSpan="2"><strong>Additional Adjustments</strong></td>
                    </tr>
                    {payment.adjustments.map((adj, idx) => (
                      <tr key={idx}>
                        <td>{adj.description}</td>
                        <td>{adj.type === 'add' ? '+' : '-'} ₹{adj.amount.toFixed(2)}</td>
                      </tr>
                    ))}
                  </>
                )}
                <tr className="total-row">
                  <td><strong>Net Salary</strong></td>
                  <td><strong>₹{payment.amount.toLocaleString()}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="slip-footer">
            <p>This is a computer-generated salary slip and does not require a signature.</p>
            <p><strong>Note:</strong> Salary is calculated based on attendance records.</p>
          </div>
        </div>

        <div className="slip-actions no-print">
          <button onClick={onClose}>Close</button>
          {!isPreview && (
            <>
              <button onClick={handlePrint}>Print</button>
              <button onClick={handleDownloadPDF}>Download PDF</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
