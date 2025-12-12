import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import FinanceSummary from './components/FinanceSummary';
import FeesDashboard from './components/FeesDashboard';
import StudentsList from './components/StudentsList';
import EmployeeDashboard from './components/EmployeeDashboard';
import AttendanceDashboard from './components/AttendanceDashboard';
import Login from './components/Login';

export default function App(){
  const [route, setRoute] = useState('dashboard');
  const [token, setToken] = useState(localStorage.getItem('token'));

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setRoute('dashboard');
  };

  if (!token) {
    return <Login onLogin={(t)=>{ 
      localStorage.setItem('token', t); 
      setToken(t); 
    }} />;
  }

  return (
    <div className="app-root">
      <Sidebar onNavigate={setRoute} onLogout={handleLogout} />
      <main className="main-content">
        <header className="topbar">
          <h2>School Admin Dashboard</h2>
        </header>
        <div className="content-area">
          {route === 'dashboard' && <FinanceSummary token={token} />}
          {route === 'students' && <StudentsList token={token} />}
          {route === 'employees' && <EmployeeDashboard token={token} />}
          {route === 'attendance' && <AttendanceDashboard token={token} />}
          {route === 'fees' && <FeesDashboard token={token} />}
          {!['dashboard', 'students', 'employees', 'attendance', 'fees'].includes(route) && (
            <div className="coming-soon">
              <h3>{route.charAt(0).toUpperCase() + route.slice(1)} Module</h3>
              <p>This feature is coming soon!</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}