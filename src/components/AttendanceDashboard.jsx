import React, { useState, useEffect } from 'react';

export default function AttendanceDashboard({ token }) {
  const [attendanceData, setAttendanceData] = useState([]);
  const [filters, setFilters] = useState({
    category: '',
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 10;

  const categories = ['Teacher', 'Receptionist', 'Lab Assistant', 'Librarian', 'Security Guard', 'Driver', 'PA', 'Technician'];

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams(filters);
      const res = await fetch(`http://localhost:5000/api/attendance/grouped?${params}`, {
        headers: { Authorization: 'Bearer ' + token }
      });
      const data = await res.json();
      setAttendanceData(data);
      setCurrentPage(1);
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    fetchAttendance();
  };

  const viewEmployeeDetails = (empData) => {
    setSelectedEmployee(empData);
    setShowDetailsModal(true);
  };

  const calculateAttendanceStats = (records) => {
    const present = records.filter(r => r.status === 'Present').length;
    const absent = records.filter(r => r.status === 'Absent').length;
    const halfDay = records.filter(r => r.status === 'Half Day').length;
    const leave = records.filter(r => r.status === 'Leave').length;
    const total = records.length;
    return { present, absent, halfDay, leave, total };
  };

  const getLeaveDetails = (records) => {
    return records.filter(r => r.status === 'Leave');
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = attendanceData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(attendanceData.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="attendance-dashboard">
      <h2>Employee Attendance</h2>

      <div className="attendance-filters">
        <div className="filter-group">
          <label>Category:</label>
          <select value={filters.category} onChange={e => setFilters({...filters, category: e.target.value})}>
            <option value="">All Categories</option>
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label>Start Date:</label>
          <input
            type="date"
            value={filters.startDate}
            onChange={e => setFilters({...filters, startDate: e.target.value})}
          />
        </div>
        <div className="filter-group">
          <label>End Date:</label>
          <input
            type="date"
            value={filters.endDate}
            onChange={e => setFilters({...filters, endDate: e.target.value})}
          />
        </div>
        <button className="filter-btn" onClick={handleFilter} disabled={loading}>
          {loading ? 'Loading...' : 'Apply Filter'}
        </button>
      </div>

      <div className="attendance-table-container">
        <table className="attendance-table">
          <thead>
            <tr>
              <th>Employee ID</th>
              <th>Name</th>
              <th>Attendance Status</th>
              <th>Leave Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map(empData => {
              const stats = calculateAttendanceStats(empData.records);
              const leaves = getLeaveDetails(empData.records);
              const pendingLeaves = leaves.filter(l => l.leaveStatus === 'Pending').length;
              
              return (
                <tr key={empData.employeeId}>
                  <td>{empData.employeeId}</td>
                  <td>{empData.employeeName}</td>
                  <td>
                    <div className="attendance-bar">
                      <div className="bar-segment present" style={{width: `${(stats.present/stats.total)*100}%`}} title={`Present: ${stats.present}`}></div>
                      <div className="bar-segment absent" style={{width: `${(stats.absent/stats.total)*100}%`}} title={`Absent: ${stats.absent}`}></div>
                      <div className="bar-segment halfday" style={{width: `${(stats.halfDay/stats.total)*100}%`}} title={`Half Day: ${stats.halfDay}`}></div>
                      <div className="bar-segment leave" style={{width: `${(stats.leave/stats.total)*100}%`}} title={`Leave: ${stats.leave}`}></div>
                    </div>
                    <div className="attendance-stats">
                      <span className="stat-item">P: {stats.present}</span>
                      <span className="stat-item">A: {stats.absent}</span>
                      <span className="stat-item">H: {stats.halfDay}</span>
                      <span className="stat-item">L: {stats.leave}</span>
                    </div>
                  </td>
                  <td>
                    {leaves.length > 0 ? (
                      <div className="leave-summary">
                        <span className="leave-count">Total: {leaves.length}</span>
                        {pendingLeaves > 0 && <span className="pending-badge">{pendingLeaves} Pending</span>}
                      </div>
                    ) : '-'}
                  </td>
                  <td>
                    <button className="details-btn" onClick={() => viewEmployeeDetails(empData)}>
                      View Details
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div className="pagination">
            <button onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1}>
              Previous
            </button>
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i + 1}
                onClick={() => paginate(i + 1)}
                className={currentPage === i + 1 ? 'active' : ''}
              >
                {i + 1}
              </button>
            ))}
            <button onClick={() => paginate(currentPage + 1)} disabled={currentPage === totalPages}>
              Next
            </button>
          </div>
        )}
      </div>

      {showDetailsModal && selectedEmployee && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal-content employee-details-modal" onClick={e => e.stopPropagation()}>
            <h3>Employee Attendance Details</h3>
            
            <div className="employee-info">
              <p><strong>Employee ID:</strong> {selectedEmployee.employeeId}</p>
              <p><strong>Name:</strong> {selectedEmployee.employeeName}</p>
              <p><strong>Category:</strong> {selectedEmployee.category}</p>
            </div>

            <h4>Daily Attendance</h4>
            <div className="daily-attendance">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedEmployee.records.map((record, idx) => (
                    <tr key={idx}>
                      <td>{new Date(record.date).toLocaleDateString('en-IN')}</td>
                      <td><span className={`status-badge ${record.status.toLowerCase().replace(' ', '-')}`}>{record.status}</span></td>
                      <td>{record.checkIn || '-'}</td>
                      <td>{record.checkOut || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {getLeaveDetails(selectedEmployee.records).length > 0 && (
              <>
                <h4>Leave Details</h4>
                <div className="leave-records">
                  {getLeaveDetails(selectedEmployee.records).map((leave, idx) => (
                    <div key={idx} className="leave-card">
                      <div className="leave-header">
                        <span className="leave-date">{new Date(leave.date).toLocaleDateString('en-IN')}</span>
                        <span className={`leave-status-badge ${leave.leaveStatus.toLowerCase()}`}>{leave.leaveStatus}</span>
                      </div>
                      <p><strong>Type:</strong> {leave.leaveType}</p>
                      <p><strong>Reason:</strong> {leave.leaveReason}</p>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className="modal-actions">
              <button onClick={() => setShowDetailsModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
