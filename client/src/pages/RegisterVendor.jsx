import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BENEFITS = [
  { icon: '📍', title: 'Get discovered nearby', text: 'Customers searching your area see your storefront on the map instantly.' },
  { icon: '📦', title: 'Manage orders & subscriptions', text: 'Handle one-off can/bottle orders and recurring daily or weekly delivery subscriptions from one dashboard.' },
  { icon: '💧', title: 'Publish purity readings', text: 'Build trust by sharing real TDS/pH lab readings customers can see before they buy.' },
  { icon: '⭐', title: 'Collect verified feedback', text: 'Reply to reviews and build a public reputation tied to real completed orders.' },
];

export default function RegisterVendor() {
  const { registerVendor } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '',
    business_name: '', description: '', address: '', city: '', gst_number: '',
    lat: '', lng: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported in this browser — enter coordinates manually.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({ ...f, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) }));
        setLocating(false);
      },
      () => {
        setError('Could not get your location — enter coordinates manually.');
        setLocating(false);
      }
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.lat || !form.lng) {
      setError('Please set your shop location (use "Detect my location" or enter coordinates).');
      return;
    }
    setLoading(true);
    try {
      await registerVendor({ ...form, lat: parseFloat(form.lat), lng: parseFloat(form.lng) });
      navigate('/vendor', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <section className="bg-gradient-to-br from-cyan-700 to-teal-800 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold">Tie up with AquaConnect</h1>
          <p className="mt-3 text-cyan-100 max-w-2xl mx-auto">
            Join the platform local purified water can & bottle sellers use to reach nearby customers, sell
            subscriptions, and manage deliveries — all with transparent purity reporting.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid sm:grid-cols-2 gap-5">
        {BENEFITS.map((b) => (
          <div key={b.title} className="bg-white border border-slate-200 rounded-xl p-5 flex gap-4">
            <div className="text-3xl">{b.icon}</div>
            <div>
              <h3 className="font-bold text-slate-800">{b.title}</h3>
              <p className="text-sm text-slate-500 mt-1">{b.text}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="max-w-2xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-800">Vendor tie-up application</h2>
          <p className="text-sm text-slate-500 mt-1">
            After you submit, your business goes to <strong>pending review</strong> — our team verifies your details
            before you go live to customers.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && <div className="bg-rose-50 text-rose-700 text-sm px-3 py-2 rounded-lg">{error}</div>}

            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Your name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
              <Field label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
              <Field label="Password" type="password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} required minLength={6} />
            </div>

            <hr className="border-slate-100" />

            <Field label="Business name" value={form.business_name} onChange={(v) => setForm({ ...form, business_name: v })} required />
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
                placeholder="e.g. RO purified water plant serving Kothrud for 10+ years, same-day can delivery"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Shop address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} required />
              <Field label="City" value={form.city} onChange={(v) => setForm({ ...form, city: v })} required />
            </div>
            <Field label="GST number (optional)" value={form.gst_number} onChange={(v) => setForm({ ...form, gst_number: v })} />

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-700">Shop location</label>
                <button type="button" onClick={useMyLocation} disabled={locating}
                  className="text-xs font-semibold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 px-3 py-1.5 rounded-full">
                  {locating ? 'Detecting…' : '📍 Detect my location'}
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-4 mt-3">
                <Field label="Latitude" value={form.lat} onChange={(v) => setForm({ ...form, lat: v })} required />
                <Field label="Longitude" value={form.lng} onChange={(v) => setForm({ ...form, lng: v })} required />
              </div>
              <p className="text-xs text-slate-400 mt-2">Used to show your shop to nearby customers on the map.</p>
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition">
              {loading ? 'Submitting…' : 'Submit tie-up application'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-500 mt-6">
          Already a partner? <Link to="/login" className="text-cyan-700 font-semibold">Log in</Link>
        </p>
      </section>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', required, minLength }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input
        type={type}
        required={required}
        minLength={minLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
      />
    </div>
  );
}
