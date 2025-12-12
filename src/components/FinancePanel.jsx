import React, {useState, useEffect} from 'react';

export default function FinancePanel({ token }){
  const [tab, setTab] = useState('discount');
  const [invoices, setInvoices] = useState([]);
  const [form, setForm] = useState({ studentId:'S1', invoiceId:'', mode:'fixed', amount:0, percentage:0, reason:'' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(()=>{ fetchInvoices(); },[]);
  
  const fetchInvoices = async ()=>{
    try {
      setLoading(true);
      setError('');
      const res = await fetch('http://localhost:5000/api/invoices', { 
        headers: { Authorization: 'Bearer '+token } 
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to fetch invoices');
      }
      const data = await res.json();
      setInvoices(data);
      if (data[0]) setForm(f=>({ ...f, invoiceId: data[0]._id }));
    } catch (err) {
      setError(err.message || 'Cannot connect to server. Please ensure backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  }

  const createAdjustment = async ()=>{
    try {
      setLoading(true);
      setError('');
      const payload = {
        studentId: form.studentId,
        invoiceId: form.invoiceId,
        type: tab === 'discount' ? 'discount' : 'waiver',
        mode: form.mode,
        amount: form.mode === 'fixed' ? form.amount : form.percentage,
        reason: form.reason
      };
      
      const res = await fetch('http://localhost:5000/api/adjustments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer '+token
        },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) throw new Error('Failed to create adjustment');
      alert('Adjustment created successfully!');
      setForm({ studentId:'S1', invoiceId:'', mode:'fixed', amount:0, percentage:0, reason:'' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="finance-panel">
      <h3>Finance Management</h3>
      
      {error && <div className="error">{error}</div>}
      
      <div className="tabs">
        <button 
          className={tab === 'discount' ? 'tab active' : 'tab'} 
          onClick={()=>setTab('discount')}
        >
          Discount
        </button>
        <button 
          className={tab === 'waiver' ? 'tab active' : 'tab'} 
          onClick={()=>setTab('waiver')}
        >
          Waiver
        </button>
      </div>

      <div className="form-section">
        <div className="form-group">
          <label>Student ID:</label>
          <input 
            value={form.studentId} 
            onChange={e=>setForm(f=>({...f, studentId: e.target.value}))}
          />
        </div>
        
        <div className="form-group">
          <label>Invoice:</label>
          <select 
            value={form.invoiceId} 
            onChange={e=>setForm(f=>({...f, invoiceId: e.target.value}))}
          >
            <option value="">Select Invoice</option>
            {invoices.map(inv => (
              <option key={inv._id} value={inv._id}>
                {inv.invoiceNumber || inv._id} - {inv.studentId} - ${inv.totalAmount || inv.total || 0}
              </option>
            ))}
          </select>
        </div>
        
        <div className="form-group">
          <label>Mode:</label>
          <select 
            value={form.mode} 
            onChange={e=>setForm(f=>({...f, mode: e.target.value}))}
          >
            <option value="fixed">Fixed Amount</option>
            <option value="percentage">Percentage</option>
          </select>
        </div>
        
        {form.mode === 'fixed' ? (
          <div className="form-group">
            <label>Amount:</label>
            <input 
              type="number" 
              value={form.amount} 
              onChange={e=>setForm(f=>({...f, amount: Number(e.target.value)}))}
            />
          </div>
        ) : (
          <div className="form-group">
            <label>Percentage:</label>
            <input 
              type="number" 
              value={form.percentage} 
              onChange={e=>setForm(f=>({...f, percentage: Number(e.target.value)}))}
            />
          </div>
        )}
        
        <div className="form-group">
          <label>Reason:</label>
          <textarea 
            value={form.reason} 
            onChange={e=>setForm(f=>({...f, reason: e.target.value}))}
            placeholder="Enter reason for adjustment"
          />
        </div>
        
        <button 
          className="submit-btn" 
          onClick={createAdjustment}
          disabled={loading || !form.invoiceId || !form.reason}
        >
          Create {tab === 'discount' ? 'Discount' : 'Waiver'}
        </button>
      </div>
    </div>
  );
}