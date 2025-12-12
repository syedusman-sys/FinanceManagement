import React, { useState, useEffect } from 'react';

export default function FinanceSummary({ token }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/fees/summary', {
        headers: { Authorization: 'Bearer ' + token }
      });
      const data = await res.json();
      setSummary(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="finance-summary">
      <h2>Finance Overview</h2>
      <div className="summary-cards">
        <div className="summary-card collected">
          <h3>Total Collected</h3>
          <p className="amount">₹{summary?.totalCollected?.toLocaleString() || 0}</p>
          <span className="count">{summary?.paidCount || 0} students paid</span>
        </div>
        
        <div className="summary-card pending">
          <h3>Pending Dues</h3>
          <p className="amount">₹{summary?.totalPending?.toLocaleString() || 0}</p>
          <span className="count">{summary?.pendingCount || 0} students pending</span>
        </div>
        
        <div className="summary-card total">
          <h3>Total Students</h3>
          <p className="amount">{summary?.totalStudents || 0}</p>
          <span className="count">Active students</span>
        </div>
      </div>
    </div>
  );
}
