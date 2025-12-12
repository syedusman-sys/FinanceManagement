import React from 'react';

export default function Sidebar({ onNavigate, onLogout }){
  return (
    <aside className="sidebar">
      <div className="brand">SCHOOL ADMIN</div>
      <nav>
        <button className="nav-item" onClick={()=>onNavigate('dashboard')}>Dashboard</button>
        <button className="nav-item" onClick={()=>onNavigate('students')}>Students</button>
        <button className="nav-item" onClick={()=>onNavigate('employees')}>Employees</button>
        <button className="nav-item" onClick={()=>onNavigate('attendance')}>Attendance</button>
        <button className="nav-item" onClick={()=>onNavigate('fees')}>Fees</button>
        <button className="nav-item" onClick={onLogout}>Logout</button>
      </nav>
    </aside>
  );
}