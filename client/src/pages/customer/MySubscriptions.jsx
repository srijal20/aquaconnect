import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import StatusBadge from '../../components/StatusBadge';

export default function MySubscriptions() {
  const [subs, setSubs] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const { data } = await api.get('/subscriptions');
    setSubs(data.subscriptions);
  }

  async function updateStatus(id, status) {
    setBusyId(id);
    try {
      await api.put(`/subscriptions/${id}`, { status });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  if (!subs) return <div className="text-slate-400 text-center py-16">Loading…</div>;

  if (subs.length === 0) {
    return (
      <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl">
        <div className="text-4xl">🔁</div>
        <p className="mt-3 text-slate-500">No active subscriptions yet.</p>
        <Link to="/vendors" className="inline-block mt-4 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold px-5 py-2.5 rounded-lg">
          Browse subscription plans
        </Link>
      </div>
    );
  }

  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {subs.map((s) => (
        <div key={s.id} className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-semibold text-slate-800">{s.plan?.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.vendor?.business_name}</p>
            </div>
            <StatusBadge status={s.status} />
          </div>
          <p className="text-sm text-slate-600 mt-3">₹{s.plan?.price.toLocaleString('en-IN')} / {s.plan?.billing_cycle.toLowerCase()}</p>
          <p className="text-xs text-slate-400 mt-1">Next delivery: {s.next_delivery_date ? new Date(s.next_delivery_date).toLocaleDateString('en-IN') : '—'}</p>
          <p className="text-xs text-slate-400">Deliver to: {s.delivery_address}</p>

          {s.status !== 'CANCELLED' && (
            <div className="flex gap-2 mt-4">
              {s.status === 'ACTIVE' ? (
                <button disabled={busyId === s.id} onClick={() => updateStatus(s.id, 'PAUSED')}
                  className="flex-1 text-xs font-semibold border border-slate-300 rounded-lg py-2 hover:bg-slate-50">
                  Pause
                </button>
              ) : (
                <button disabled={busyId === s.id} onClick={() => updateStatus(s.id, 'ACTIVE')}
                  className="flex-1 text-xs font-semibold border border-slate-300 rounded-lg py-2 hover:bg-slate-50">
                  Resume
                </button>
              )}
              <button disabled={busyId === s.id} onClick={() => updateStatus(s.id, 'CANCELLED')}
                className="flex-1 text-xs font-semibold border border-rose-200 text-rose-600 rounded-lg py-2 hover:bg-rose-50">
                Cancel
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
