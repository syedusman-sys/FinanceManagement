import React from 'react';

export default function InvoiceModal({ student, invoice, onClose }) {
  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    window.print();
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="invoice-modal" onClick={e => e.stopPropagation()}>
        <div id="invoice-content" className="invoice-content">
          <div className="invoice-header">
            <h1>SCHOOL NAME</h1>
            <p>School Address, City, State - PIN</p>
            <p>Phone: +91 XXXXXXXXXX | Email: school@example.com</p>
            <hr />
            <h2>FEE RECEIPT</h2>
          </div>

          <div className="invoice-details">
            <div className="invoice-row">
              <div>
                <strong>Invoice No:</strong> {invoice.invoiceNumber}
              </div>
              <div>
                <strong>Date:</strong> {formatDate(invoice.issuedDate)}
              </div>
            </div>
            <div className="invoice-row">
              <div>
                <strong>Status:</strong> <span className="paid-badge">{invoice.status}</span>
              </div>
            </div>
          </div>

          <div className="student-details">
            <h3>Student Details</h3>
            <table>
              <tbody>
                <tr>
                  <td><strong>Name:</strong></td>
                  <td>{student.name}</td>
                </tr>
                <tr>
                  <td><strong>Roll Number:</strong></td>
                  <td>{student.rollNumber}</td>
                </tr>
                <tr>
                  <td><strong>Class:</strong></td>
                  <td>{student.class} - {student.section}</td>
                </tr>
                <tr>
                  <td><strong>Father's Name:</strong></td>
                  <td>{student.fatherName}</td>
                </tr>
                <tr>
                  <td><strong>Contact:</strong></td>
                  <td>{student.contactNumber}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="fee-details">
            <h3>Fee Details</h3>
            <table className="fee-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className='lettershow'>{item.title}</td>
                    <td>₹{item.finalAmount.toLocaleString()}</td>
                  </tr>
                ))}
                <tr className="subtotal-row">
                  <td><strong>Subtotal</strong></td>
                  <td><strong>₹{invoice.subtotal.toLocaleString()}</strong></td>
                </tr>
                {invoice.concessions && invoice.concessions.length > 0 && invoice.concessions.map((con, idx) => (
                  <tr key={idx} className="discount-row ">
                    <td>{con.description} {con.percent > 0 && `(${con.percent}%)`}</td>
                    <td>- ₹{con.amount.toLocaleString()}</td>
                  </tr>
                ))}
                {invoice.totalConcession > 0 && (
                  <tr className="discount-row">
                    <td><strong>Total Discount</strong></td>
                    <td><strong>- ₹{invoice.totalConcession.toLocaleString()}</strong></td>
                  </tr>
                )}
                <tr className="total-row">
                  <td><strong>Total Amount</strong></td>
                  <td><strong>₹{invoice.totalAmount.toLocaleString()}</strong></td>
                </tr>
                <tr className="paid-row">
                  <td><strong>Amount Paid</strong></td>
                  <td><strong>₹{(invoice.totalAmount - invoice.balanceDue).toLocaleString()}</strong></td>
                </tr>
                <tr className="balance-row">
                  <td><strong>Balance Due</strong></td>
                  <td><strong>₹{invoice.balanceDue.toLocaleString()}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="invoice-footer">
            <p>This is a computer-generated receipt and does not require a signature.</p>
            <p><strong>Thank you for your payment!</strong></p>
          </div>
        </div>

        <div className="invoice-actions no-print">
          <button onClick={onClose}>Close</button>
          <button onClick={handlePrint}>Print</button>
          <button onClick={handleDownload}>Download PDF</button>
        </div>
      </div>
    </div>
  );
}
