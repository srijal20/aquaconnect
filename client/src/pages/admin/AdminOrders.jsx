import { useEffect, useState } from 'react';
import api from '../../api/client';
import StatusBadge from '../../components/StatusBadge';

export default function AdminOrders() {
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    api.get('/admin/orders').then(({ data }) => setOrders(data.orders));
  }, []);

  if (!orders) return <div className="text-slate-400 text-center py-16">Loading…</div>;

  return (
    <div>
      <h2 className="font-bold text-slate-800">All orders</h2>
      <div className="mt-4 overflow-x-auto bg-white border border-slate-200 rounded-xl">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-3">Order</th>
              <th className="text-left px-4 py-3">Customer</th>
              <th className="text-left px-4 py-3">Vendor</th>
              <th className="text-left px-4 py-3">Amount</th>
              <th className="text-left px-4 py-3">Payment</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium">#{o.id}</td>
                <td className="px-4 py-3">{o.customer_name}</td>
                <td className="px-4 py-3">{o.vendor_name}</td>
                <td className="px-4 py-3">₹{o.total_amount.toLocaleString('en-IN')}</td>
                <td className="px-4 py-3"><StatusBadge status={o.payment_status} /></td>
                <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                <td className="px-4 py-3 text-slate-400">{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
