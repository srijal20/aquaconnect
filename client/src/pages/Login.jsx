import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { user } = await login(form.email, form.password);
      const redirectTo =
        location.state?.from || (user.role === 'ADMIN' ? '/admin' : user.role === 'VENDOR' ? '/vendor' : '/account');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(role) {
    const creds = {
      customer: { email: 'priya.sharma@gmail.com', password: 'Customer@123' },
      vendor: { email: 'sanjay@bhosalewater.in', password: 'Vendor@123' },
      admin: { email: 'admin@aquaconnect.in', password: 'Admin@123' },
    }[role];
    setForm(creds);
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <h1 className="text-2xl font-bold text-slate-800 text-center">Welcome back</h1>
      <p className="text-slate-500 text-center mt-1">Log in to your AquaConnect account</p>

      <form onSubmit={handleSubmit} className="mt-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        {error && <div className="bg-rose-50 text-rose-700 text-sm px-3 py-2 rounded-lg">{error}</div>}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition"
        >
          {loading ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <div className="mt-4 bg-slate-100 rounded-xl p-4 text-center">
        <p className="text-xs text-slate-500 mb-2">Demo accounts (this is a sample deployment)</p>
        <div className="flex gap-2 justify-center flex-wrap">
          <button onClick={() => fillDemo('customer')} className="text-xs bg-white border border-slate-300 rounded-full px-3 py-1 hover:border-cyan-400">
            Customer
          </button>
          <button onClick={() => fillDemo('vendor')} className="text-xs bg-white border border-slate-300 rounded-full px-3 py-1 hover:border-cyan-400">
            Vendor
          </button>
          <button onClick={() => fillDemo('admin')} className="text-xs bg-white border border-slate-300 rounded-full px-3 py-1 hover:border-cyan-400">
            Admin
          </button>
        </div>
      </div>

      <p className="text-center text-sm text-slate-500 mt-6">
        New to AquaConnect?{' '}
        <Link to="/register" className="text-cyan-700 font-semibold">Create a customer account</Link>
        {' '}or{' '}
        <Link to="/join-as-vendor" className="text-cyan-700 font-semibold">register as a vendor</Link>.
      </p>
    </div>
  );
}
