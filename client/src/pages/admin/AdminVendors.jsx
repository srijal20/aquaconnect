import { useEffect, useState } from 'react';
import api from '../../api/client';
import StatusBadge from '../../components/StatusBadge';

export default function AdminVendors() {
  const [vendors, setVendors] = useState(null);
  const [filter, setFilter] = useState('PENDING');
  const [busyId, setBusyId] = useState(null);
  const [reasonDrafts, setReasonDrafts] = useState({});

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const { data } = await api.get('/admin/vendors');
    setVendors(data.vendors);
  }

  async function approve(v) {
    setBusyId(v.id);
    try {
      await api.put(`/admin/vendors/${v.id}/approve`);
      await load();
    } finally {
      setBusyId(null);
    }
  }

  async function reject(v) {
    setBusyId(v.id);
    try {
      await api.put(`/admin/vendors/${v.id}/reject`, { reason: reasonDrafts[v.id] });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  async function suspend(v) {
    if (!confirm(`Suspend ${v.business_name}? They'll be hidden from customers.`)) return;
    setBusyId(v.id);
    try {
      await api.put(`/admin/vendors/${v.id}/suspend`);
      await load();
    } finally {
      setBusyId(null);
    }
  }

  if (!vendors) return <div className="text-slate-400 text-center py-16">Loading…</div>;

  const filtered = filter ? vendors.filter((v) => v.status === filter) : vendors;

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="font-bold text-slate-800">Vendor tie-up requests</h2>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm">
          <option value="">All</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
      </div>

      <div className="mt-4 space-y-3">
        {filtered.length === 0 && <p className="text-slate-400 text-sm">No vendors in this view.</p>}
        {filtered.map((v) => (
          <div key={v.id} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-800">{v.business_name}</p>
                <p className="text-xs text-slate-500">{v.owner_email} · {v.owner_phone}</p>
                <p className="text-xs text-slate-500">{v.address}, {v.city}</p>
                {v.gst_number && <p className="text-xs text-slate-400">GST: {v.gst_number}</p>}
              </div>
              <StatusBadge status={v.status} />
            </div>
            <p className="text-sm text-slate-600 mt-2">{v.description}</p>
            {v.rejection_reason && <p className="text-xs text-rose-600 mt-1">Reason: {v.rejection_reason}</p>}

            {v.status === 'PENDING' && (
              <div className="mt-3 space-y-2">
                <input
                  value={reasonDrafts[v.id] || ''}
                  onChange={(e) => setReasonDrafts({ ...reasonDrafts, [v.id]: e.target.value })}
                  placeholder="Rejection reason (only needed if rejecting)"
                  className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <div className="flex gap-2">
                  <button disabled={busyId === v.id} onClick={() => approve(v)}
                    className="flex-1 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white py-2 rounded-lg">
                    Approve
                  </button>
                  <button disabled={busyId === v.id} onClick={() => reject(v)}
                    className="flex-1 text-sm font-semibold bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white py-2 rounded-lg">
                    Reject
                  </button>
                </div>
              </div>
            )}
            {v.status === 'APPROVED' && (
              <button disabled={busyId === v.id} onClick={() => suspend(v)}
                className="mt-3 text-xs font-semibold text-rose-600 border border-rose-200 rounded-lg px-3 py-1.5 hover:bg-rose-50">
                Suspend vendor
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
