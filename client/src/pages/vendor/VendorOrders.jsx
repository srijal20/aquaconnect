import { useEffect, useState } from 'react';
import api from '../../api/client';
import StatusBadge from '../../components/StatusBadge';

const NEXT_ACTION = {
  PLACED: { status: 'CONFIRMED', label: 'Confirm order' },
  CONFIRMED: { status: 'OUT_FOR_DELIVERY', label: 'Mark out for delivery' },
  OUT_FOR_DELIVERY: { status: 'DELIVERED', label: 'Mark delivered' },
};

export default function VendorOrders() {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const { data } = await api.get('/vendor/orders');
    setOrders(data.orders);
  }

  async function updateStatus(order, status) {
    setBusyId(order.id);
    try {
      const payload = { status };
      if (status === 'OUT_FOR_DELIVERY') payload.eta_minutes = 25;
      await api.put(`/vendor/orders/${order.id}/status`, payload);
      await load();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (!orders) return <div className="text-slate-400 text-center py-16">Loading…</div>;

  const filtered = filter ? orders.filter((o) => o.status === filter) : orders;

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="font-bold text-slate-800">Incoming orders</h2>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm">
          <option value="">All statuses</option>
          <option value="PLACED">Placed</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="OUT_FOR_DELIVERY">Out for delivery</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="mt-4 space-y-3">
        {filtered.length === 0 && <p className="text-slate-400 text-sm">No orders in this view.</p>}
        {filtered.map((o) => {
          const next = NEXT_ACTION[o.status];
          return (
            <div key={o.id} className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-800">Order #{o.id} · {o.customer_name}</p>
                  <p className="text-xs text-slate-500">{o.customer_phone} · {o.delivery_address}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-slate-800">₹{o.total_amount.toLocaleString('en-IN')}</span>
                  <StatusBadge status={o.status} />
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {o.items.map((i) => `${i.name_snapshot} × ${i.qty}`).join(', ')}
              </p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-slate-400">{new Date(o.created_at).toLocaleString('en-IN')}</span>
                {next && (
                  <button
                    disabled={busyId === o.id}
                    onClick={() => updateStatus(o, next.status)}
                    className="text-xs font-semibold bg-cyan-600 hover:bg-cyan-700 disabled:opacity-60 text-white px-3 py-1.5 rounded-lg"
                  >
                    {busyId === o.id ? 'Updating…' : next.label}
                  </button>
                )}
                {(o.status === 'PLACED' || o.status === 'CONFIRMED') && (
                  <button
                    disabled={busyId === o.id}
                    onClick={() => updateStatus(o, 'CANCELLED')}
                    className="text-xs font-semibold text-rose-600 ml-2"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
