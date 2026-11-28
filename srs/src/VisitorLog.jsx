import React, { useState, useEffect } from 'react';
import { UserCheck, Calendar, Clock, Phone, PlusCircle, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';

export default function VisitorLog({ visitors: propVisitors = [], onAddVisitor = () => {} }) {
  const [localVisitors, setLocalVisitors] = useState(() => {
    const saved = localStorage.getItem('hostel_visitors');
    return saved ? JSON.parse(saved) : [
      { id: 1, visitorName: 'Md. Abdul Karim', relation: 'Father', phone: '01711223344', visitDate: '2026-11-20', visitTime: '15:00', status: 'Pending' },
      { id: 2, visitorName: 'Fatema Begum', relation: 'Mother', phone: '01811223355', visitDate: '2026-11-22', visitTime: '11:30', status: 'Approved' }
    ];
  });

  const visitors = Array.isArray(propVisitors) && propVisitors.length > 0 ? propVisitors : localVisitors;

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    visitorName: '',
    relation: 'Father',
    phone: '',
    visitDate: '',
    visitTime: ''
  });

  useEffect(() => {
    localStorage.setItem('hostel_visitors', JSON.stringify(localVisitors));
  }, [localVisitors]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.visitorName || !formData.phone || !formData.visitDate || !formData.visitTime) {
      alert('Please fill in all required fields!');
      return;
    }

    const newVisitor = {
      id: Date.now(),
      ...formData,
      date: formData.visitDate,
      time: formData.visitTime,
      status: 'Pending'
    };

    setLocalVisitors((prev) => [newVisitor, ...prev]);
    onAddVisitor(newVisitor);
    setFormData({ visitorName: '', relation: 'Father', phone: '', visitDate: '', visitTime: '' });
    setShowForm(false);
  };

  const handleDelete = (id) => {
    setLocalVisitors((prev) => prev.filter((v) => v.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <UserCheck className="text-purple-600" /> Visitor & Guardian Log
          </h2>
          <p className="text-sm text-slate-500 mt-1">Manage guardian visits and entry logs prior to approval</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2 transition shadow-sm"
        >
          <PlusCircle size={18} /> {showForm ? 'Close Form' : 'New Visitor Request'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-md border border-purple-100 space-y-4 animate-fadeIn">
          <h3 className="font-semibold text-slate-700 border-b pb-2">Enter Visitor & Guardian Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Visitor Name</label>
              <input
                type="text"
                value={formData.visitorName}
                onChange={(e) => setFormData({ ...formData, visitorName: e.target.value })}
                placeholder="e.g. Md. Abdul Karim"
                className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Relation</label>
              <select
                value={formData.relation}
                onChange={(e) => setFormData({ ...formData, relation: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="Father">Father</option>
                <option value="Mother">Mother</option>
                <option value="Brother">Brother</option>
                <option value="Guardian">Other Guardian</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="017xxxxxxxx"
                className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Visit Date</label>
                <input
                  type="date"
                  value={formData.visitDate}
                  onChange={(e) => setFormData({ ...formData, visitDate: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Visit Time</label>
                <input
                  type="time"
                  value={formData.visitTime}
                  onChange={(e) => setFormData({ ...formData, visitTime: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border rounded-xl text-sm text-slate-600 hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-medium transition shadow-sm"
            >
              Submit Request
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b bg-slate-50">
          <h3 className="font-semibold text-slate-700 text-sm">Previous Visitor Records</h3>
        </div>
        {visitors.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">No visitor requests found.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {visitors.map((v) => (
              <div key={v.id} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/50 transition">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-800">{v.visitorName}</span>
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">{v.relation}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Phone size={13} /> {v.phone}</span>
                    <span className="flex items-center gap-1"><Calendar size={13} /> {v.visitDate || v.date}</span>
                    <span className="flex items-center gap-1"><Clock size={13} /> {v.visitTime || v.time}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                  <span className={`text-xs px-3 py-1 rounded-full font-medium flex items-center gap-1 ${
                    v.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {v.status === 'Approved' ? <CheckCircle size={13} /> : <AlertCircle size={13} />}
                    {v.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(v.id)}
                    className="text-slate-400 hover:text-red-500 p-1 transition"
                    title="Delete record"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}