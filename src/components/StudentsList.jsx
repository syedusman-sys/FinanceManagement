import React, { useState } from 'react';

export default function StudentsList({ token }) {
  const [filters, setFilters] = useState({ class: '', section: '' });
  const [students, setStudents] = useState([]);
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

  return (
    <div className="students-list">
      <h2>Students List</h2>
      
      <div className="search-filters">
        <select value={filters.class} onChange={e => setFilters({...filters, class: e.target.value})}>
          <option value="">All Classes</option>
          {['5','6','7','8','9','10'].map(c => <option key={c} value={c}>Class {c}</option>)}
        </select>
        
        <select value={filters.section} onChange={e => setFilters({...filters, section: e.target.value})}>
          <option value="">All Sections</option>
          {['A','B'].map(s => <option key={s} value={s}>Section {s}</option>)}
        </select>
        
        <button onClick={searchStudents} disabled={loading}>
          {loading ? 'Loading...' : 'Search'}
        </button>
      </div>

      <div className="students-table">
        <table>
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Name</th>
              <th>Class</th>
              <th>Section</th>
              <th>Father's Name</th>
              <th>Contact</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan="7" style={{textAlign: 'center', padding: '20px'}}>
                  {loading ? 'Loading...' : 'No students found. Please select filters and search.'}
                </td>
              </tr>
            ) : (
              students.map(student => (
                <tr key={student.rollNumber}>
                  <td>{student.rollNumber}</td>
                  <td>{student.name}</td>
                  <td>{student.class}</td>
                  <td>{student.section}</td>
                  <td>{student.fatherName}</td>
                  <td>{student.contactNumber}</td>
                  <td>{student.email}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
