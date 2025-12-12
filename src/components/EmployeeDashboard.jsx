import React, { useState, useEffect } from 'react';
import SalarySlip from './SalarySlip';

export default function EmployeeDashboard({ token }) {
  const [summary, setSummary] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [showSalaryModal, setShowSalaryModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showSlipModal, setShowSlipModal] = useState(false);
  const [slipData, setSlipData] = useState(null);
  const [salaryData, setSalaryData] = useState({
    month: new Date().toLocaleString('default', { month: 'long' }),
    year: new Date().getFullYear(),
    paymentMethod: 'BANK_TRANSFER'
  });
  const [previewData, setPreviewData] = useState(null);
  const [adjustments, setAdjustments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showPreviewSlip, setShowPreviewSlip] = useState(false);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/employees/summary', {
        headers: { Authorization: 'Bearer ' + token }
      });
      const data = await res.json();
      setSummary(data);
    } catch (err) {
      console.error(err);
    }
  };

  const viewEmployees = async (category) => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:5000/api/employees/category/${category}`, {
        headers: { Authorization: 'Bearer ' + token }
      });
      const data = await res.json();
      setEmployees(data);
      setSelectedCategory(category);
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const openSalaryModal = async (employee) => {
    setSelectedEmployee(employee);
    setAdjustments([]);
    setPreviewData(null);
    setShowSalaryModal(true);
    await previewSalary(employee.employeeId);
  };

  const previewSalary = async (empId, customMonth, customYear) => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/employees/preview-salary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token
        },
        body: JSON.stringify({
          employeeId: empId,
          month: customMonth || salaryData.month,
          year: customYear || salaryData.year
        })
      });
      
      if (!res.ok) {
        throw new Error('Failed to fetch salary preview');
      }
      
      const data = await res.json();
      setPreviewData(data);
    } catch (err) {
      console.error('Preview error:', err);
      alert('Error loading salary preview. Please ensure backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const addAdjustment = () => {
    setAdjustments([...adjustments, { description: '', amount: 0, type: 'add', proof: null, proofName: '' }]);
  };

  const updateAdjustment = (index, field, value) => {
    const newAdj = [...adjustments];
    newAdj[index][field] = value;
    setAdjustments(newAdj);
  };

  const handleFileUpload = (index, file) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newAdj = [...adjustments];
        newAdj[index].proof = reader.result;
        newAdj[index].proofName = file.name;
        setAdjustments(newAdj);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeAdjustment = (index) => {
    setAdjustments(adjustments.filter((_, i) => i !== index));
  };

  const calculateFinalAmount = () => {
    if (!previewData) return 0;
    let amount = previewData.calculatedAmount;
    adjustments.forEach(adj => {
      if (adj.amount > 0) {
        if (adj.type === 'add') {
          amount += Number(adj.amount);
        } else {
          amount -= Number(adj.amount);
        }
      }
    });
    return Math.max(0, amount);
  };

  const paySalary = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/employees/pay-salary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token
        },
        body: JSON.stringify({
          employeeId: selectedEmployee.employeeId,
          month: salaryData.month,
          year: salaryData.year,
          paymentMethod: salaryData.paymentMethod,
          adjustments: adjustments.filter(adj => adj.description && adj.amount > 0).map(adj => ({
            description: adj.description,
            amount: adj.amount,
            type: adj.type,
            proof: adj.proof,
            proofName: adj.proofName
          }))
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      alert('Salary paid successfully!');
      setShowSalaryModal(false);
      
      viewSalarySlip(data.payment._id);
      viewEmployees(selectedCategory);
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const viewSalarySlip = async (paymentId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/employees/salary-slip/${paymentId}`, {
        headers: { Authorization: 'Bearer ' + token }
      });
      const data = await res.json();
      setSlipData(data);
      setShowSlipModal(true);
    } catch (err) {
      console.error(err);
    }
  };

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  return (
    <div className="employee-dashboard">
      <h2>Employee Management</h2>

      {!selectedCategory ? (
        <div className="category-grid">
          {summary.map(cat => (
            <div key={cat._id} className="category-card">
              <h3>{cat._id}</h3>
              <p className="emp-count">{cat.count} Employees</p>
              <p className="total-salary">Total Salary: ₹{cat.totalSalary.toLocaleString()}</p>
              <button className="view-btn" onClick={() => viewEmployees(cat._id)}>
                View All Employees
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="employees-section">
          <button className="back-btn" onClick={() => setSelectedCategory(null)}>← Back to Categories</button>
          <h3>{selectedCategory} - Employees</h3>

          <div className="employees-table">
            <table>
              <thead>
                <tr>
                  <th>Emp ID</th>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Salary</th>
                  <th>Last Paid</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {employees.map(emp => (
                  <tr key={emp.employeeId}>
                    <td>{emp.employeeId}</td>
                    <td>{emp.name}</td>
                    <td>{emp.contactNumber}</td>
                    <td>
                      <div>₹{emp.salary.toLocaleString()}/month</div>
                      <div className="per-day-salary">₹{(emp.salary / 30).toFixed(2)}/day</div>
                    </td>
                    <td>
                      {emp.lastPaidSalary ? (
                        <div>
                          <div>{emp.lastPaidSalary.month} {emp.lastPaidSalary.year}</div>
                          <div className="last-paid-amount">₹{emp.lastPaidSalary.amount.toLocaleString()}</div>
                        </div>
                      ) : (
                        <span className="not-paid">Not Paid Yet</span>
                      )}
                    </td>
                    <td>
                      <button className="salary-btn" onClick={() => openSalaryModal(emp)}>
                        Pay Salary
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showSalaryModal && selectedEmployee && (
        <div className="modal-overlay" onClick={() => setShowSalaryModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Pay Salary</h3>

            <div className="employee-info">
              <p><strong>Employee:</strong> {selectedEmployee.name}</p>
              <p><strong>ID:</strong> {selectedEmployee.employeeId}</p>
              <p><strong>Category:</strong> {selectedEmployee.category}</p>
            </div>

            <div className="salary-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Month:</label>
                  <select value={salaryData.month} onChange={e => {
                    const newMonth = e.target.value;
                    setSalaryData({...salaryData, month: newMonth});
                    if (selectedEmployee) previewSalary(selectedEmployee.employeeId, newMonth, salaryData.year);
                  }}>
                    {months.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Year:</label>
                  <select value={salaryData.year} onChange={e => {
                    const newYear = Number(e.target.value);
                    setSalaryData({...salaryData, year: newYear});
                    if (selectedEmployee) previewSalary(selectedEmployee.employeeId, salaryData.month, newYear);
                  }}>
                    {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {previewData && (
              <div className="salary-preview">
                <h4>Salary Calculation for {salaryData.month} {salaryData.year}</h4>
                <table className="preview-table">
                  <tbody>
                    <tr>
                      <td>Base Salary</td>
                      <td>₹{previewData.baseSalary.toLocaleString()}</td>
                    </tr>
                    <tr>
                      <td>Total Days in Month</td>
                      <td>{previewData.totalDays} days</td>
                    </tr>
                    <tr>
                      <td>Present Days</td>
                      <td>{previewData.presentDays || 0} days</td>
                    </tr>
                    <tr>
                      <td>Weekend Days</td>
                      <td>{previewData.weekendDays || 0} days</td>
                    </tr>
                    <tr>
                      <td>Absent Days</td>
                      <td>{previewData.absentDays} days</td>
                    </tr>
                    <tr>
                      <td>Half Days</td>
                      <td>{previewData.halfDays} days</td>
                    </tr>
                    <tr className="deduction-row">
                      <td>Attendance Deduction</td>
                      <td>- ₹{previewData.deduction.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            <div className="adjustments-section">
              <div className="adjustments-header">
                <h4>Additional Adjustments</h4>
                <button type="button" className="add-adjustment-btn" onClick={addAdjustment}>+ Add</button>
              </div>
              {adjustments.map((adj, index) => (
                <div key={index}>
                  <div className="adjustment-row">
                    <input
                      type="text"
                      placeholder="Description (e.g., Bonus, Fine)"
                      value={adj.description}
                      onChange={e => updateAdjustment(index, 'description', e.target.value)}
                      className="adj-desc"
                    />
                    <input
                      type="number"
                      placeholder="Amount"
                      value={adj.amount || ''}
                      onChange={e => updateAdjustment(index, 'amount', Number(e.target.value))}
                      className="adj-amount"
                    />
                    <select value={adj.type} onChange={e => updateAdjustment(index, 'type', e.target.value)} className="adj-type">
                      <option value="add">➕ Add</option>
                      <option value="subtract">➖ Subtract</option>
                    </select>
                    <div className="adj-upload">
                      <input
                        type="file"
                        id={`file-${index}`}
                        className="file-input"
                        accept="image/*"
                        onChange={e => handleFileUpload(index, e.target.files[0])}
                      />
                      <label htmlFor={`file-${index}`} className="upload-btn">
                        📎 Upload
                      </label>
                    </div>
                    <button type="button" className="remove-adj-btn" onClick={() => removeAdjustment(index)}>✕</button>
                  </div>
                  {adj.proofName && <div className="file-name">✓ {adj.proofName}</div>}
                </div>
              ))}
            </div>

            {previewData && (
              <div className="final-amount">
                <h3>Final Salary: ₹{calculateFinalAmount().toFixed(2)}</h3>
              </div>
            )}

            <div className="salary-form">
              <div className="form-group">
                <label>Payment Method:</label>
                <select value={salaryData.paymentMethod} onChange={e => setSalaryData({...salaryData, paymentMethod: e.target.value})}>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="CARD">Card</option>
                </select>
              </div>
            </div>

            <div className="modal-actions">
              <button onClick={() => setShowSalaryModal(false)}>Cancel</button>
              <button className="preview-slip-btn" onClick={() => setShowPreviewSlip(true)}>
                Preview Slip
              </button>
              <button className="pay-btn" onClick={paySalary} disabled={loading}>
                Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {showSlipModal && slipData && (
        <SalarySlip
          payment={slipData.payment}
          employee={slipData.employee}
          onClose={() => setShowSlipModal(false)}
        />
      )}

      {showPreviewSlip && previewData && selectedEmployee && (
        <SalarySlip
          payment={{
            baseSalary: previewData.baseSalary,
            totalDays: previewData.totalDays,
            absentDays: previewData.absentDays,
            halfDays: previewData.halfDays,
            deduction: previewData.deduction,
            adjustments: adjustments.filter(adj => adj.description && adj.amount > 0),
            amount: calculateFinalAmount(),
            month: salaryData.month,
            year: salaryData.year,
            paymentMethod: salaryData.paymentMethod,
            paidDate: new Date()
          }}
          employee={selectedEmployee}
          onClose={() => setShowPreviewSlip(false)}
          isPreview={true}
        />
      )}
    </div>
  );
}
