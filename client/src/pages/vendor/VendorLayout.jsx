import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';

const LINKS = [
  { to: '/vendor', label: 'Overview', end: true, icon: '📊' },
  { to: '/vendor/orders', label: 'Orders', icon: '📦' },
  { to: '/vendor/products', label: 'Products', icon: '🧴' },
  { to: '/vendor/plans', label: 'Subscription plans', icon: '🔁' },
  { to: '/vendor/purity', label: 'Purity readings', icon: '💧' },
  { to: '/vendor/reviews', label: 'Reviews', icon: '⭐' },
  { to: '/vendor/profile', label: 'Business profile', icon: '🏪' },
];

export default function VendorLayout() {
  const { vendor } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-slate-800">Vendor dashboard</h1>
        {vendor && <StatusBadge status={vendor.status} />}
      </div>

      {vendor?.status === 'PENDING' && (
        <div className="mt-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-xl p-4">
          Your tie-up application is <strong>pending admin review</strong>. You can set up your catalog now — it'll go
          live to customers as soon as you're approved.
        </div>
      )}
      {vendor?.status === 'REJECTED' && (
        <div className="mt-4 bg-rose-50 border border-rose-200 text-rose-800 text-sm rounded-xl p-4">
          Your tie-up application was rejected{vendor.rejection_reason ? `: ${vendor.rejection_reason}` : '.'} Update
          your profile and contact support to reapply.
        </div>
      )}
      {vendor?.status === 'SUSPENDED' && (
        <div className="mt-4 bg-slate-100 border border-slate-300 text-slate-700 text-sm rounded-xl p-4">
          Your account is currently suspended and hidden from customers. Contact AquaConnect support for details.
        </div>
      )}

      <div className="mt-6 grid lg:grid-cols-5 gap-6">
        <nav className="lg:col-span-1 flex lg:flex-col gap-1 overflow-x-auto">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                  isActive ? 'bg-cyan-50 text-cyan-700' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <span>{l.icon}</span> {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="lg:col-span-4">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
