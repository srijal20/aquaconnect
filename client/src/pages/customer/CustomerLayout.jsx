import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LINKS = [
  { to: '/account', label: 'Overview', end: true },
  { to: '/account/subscriptions', label: 'Subscriptions' },
];

export default function CustomerLayout() {
  const { user } = useAuth();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-slate-800">My account</h1>
        <p className="text-sm text-slate-500">{user?.name} · {user?.email}</p>
      </div>
      <div className="mt-6 flex gap-1 border-b border-slate-200">
        {LINKS.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) =>
              `px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition ${
                isActive ? 'border-cyan-600 text-cyan-700' : 'border-transparent text-slate-500 hover:text-slate-700'
              }`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </div>
      <div className="mt-6">
        <Outlet />
      </div>
    </div>
  );
}
