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

export default function VendorOverview() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/vendor/stats').then(({ data }) => setStats(data));
  }, []);

  if (!stats) return <div className="text-slate-400 text-center py-16">Loading stats…</div>;

  return (
    <div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Total orders" value={stats.order_count} icon="📦" />
        <StatCard label="Pending / active orders" value={stats.pending_orders} icon="⏳" />
        <StatCard label="Revenue (paid orders)" value={`₹${stats.revenue.toLocaleString('en-IN')}`} icon="💰" />
        <StatCard label="Active subscriptions" value={stats.active_subscriptions} icon="🔁" />
        <StatCard label="Average rating" value={stats.avg_rating ? `${stats.avg_rating} ★` : '—'} icon="⭐" />
        <StatCard label="Total reviews" value={stats.review_count} icon="💬" />
      </div>

      <div className="mt-6 bg-white border border-slate-200 rounded-xl p-5">
        <h3 className="font-bold text-slate-800">Quick tips</h3>
        <ul className="mt-3 space-y-2 text-sm text-slate-600">
          <li>💧 Publish a fresh purity reading regularly — vendors with recent readings convert more customers.</li>
          <li>📦 Move orders through Confirmed → Out for delivery → Delivered promptly to keep customers informed.</li>
          <li>⭐ Reply to reviews (especially critical ones) — customers notice responsive vendors.</li>
        </ul>
      </div>
    </div>
  );
}
