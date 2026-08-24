import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import StatusBadge from '../../components/StatusBadge';

export default function CustomerOverview() {
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    api.get('/orders').then(({ data }) => setOrders(data.orders));
  }, []);

  if (!orders) return <div className="text-slate-400 text-center py-16">Loading your orders…</div>;

  if (orders.length === 0) {
    return (
      <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl">
        <div className="text-4xl">🛒</div>
        <p className="mt-3 text-slate-500">You haven't placed any orders yet.</p>
        <Link to="/vendors" className="inline-block mt-4 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold px-5 py-2.5 rounded-lg">
          Browse vendors
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="font-bold text-slate-800">Your orders</h2>
      {orders.map((o) => (
        <Link
          key={o.id}
          to={`/account/orders/${o.id}`}
          className="block bg-white border border-slate-200 rounded-xl p-4 hover:border-cyan-300 hover:shadow-sm transition"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold text-slate-800">Order #{o.id} · {o.vendor?.business_name}</p>
              <p className="text-xs text-slate-500 mt-1">
                {o.items.map((i) => `${i.name_snapshot} × ${i.qty}`).join(', ')}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-semibold text-slate-800">₹{o.total_amount.toLocaleString('en-IN')}</span>
              <StatusBadge status={o.status} />
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-2">Placed {new Date(o.created_at).toLocaleString('en-IN')}</p>
        </Link>
      ))}
    </div>
  );
}
