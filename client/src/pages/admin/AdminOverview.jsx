import { useEffect, useState } from 'react';
import api from '../../api/client';

function StatCard({ label, value, icon }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500">{label}</span>
        <span className="text-xl">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-slate-800 mt-2">{value}</p>
    </div>
  );
}

export default function AdminOverview() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/admin/stats').then(({ data }) => setStats(data));
  }, []);

  if (!stats) return <div className="text-slate-400 text-center py-16">Loading…</div>;

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <StatCard label="Approved vendors" value={stats.vendors_by_status.APPROVED || 0} icon="✅" />
      <StatCard label="Pending tie-up requests" value={stats.vendors_by_status.PENDING || 0} icon="⏳" />
      <StatCard label="Rejected vendors" value={stats.vendors_by_status.REJECTED || 0} icon="🚫" />
      <StatCard label="Customers" value={stats.customer_count} icon="👤" />
      <StatCard label="Total orders" value={stats.order_count} icon="📦" />
      <StatCard label="Platform GMV" value={`₹${stats.gmv.toLocaleString('en-IN')}`} icon="💰" />
      <StatCard label="Active subscriptions" value={stats.active_subscriptions} icon="🔁" />
      <StatCard label="Avg. platform rating" value={stats.avg_platform_rating ? `${stats.avg_platform_rating} ★` : '—'} icon="⭐" />
    </div>
  );
}
