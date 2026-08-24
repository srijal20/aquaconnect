import { useEffect, useState } from 'react';
import api from '../../api/client';

const EMPTY = { name: '', description: '', price: '', billing_cycle: 'MONTHLY', liters_per_delivery: '', deliveries_per_cycle: '' };

export default function VendorPlans() {
  const [plans, setPlans] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const { data } = await api.get('/vendor/plans');
    setPlans(data.plans);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/vendor/plans', {
        ...form,
        price: parseFloat(form.price),
        liters_per_delivery: form.liters_per_delivery ? parseFloat(form.liters_per_delivery) : undefined,
        deliveries_per_cycle: form.deliveries_per_cycle ? parseInt(form.deliveries_per_cycle) : undefined,
      });
      setForm(EMPTY);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(p) {
    await api.put(`/vendor/plans/${p.id}`, { active: !p.active });
    load();
  }

  async function remove(p) {
    if (!confirm(`Delete "${p.name}"?`)) return;
    await api.delete(`/vendor/plans/${p.id}`);
    load();
  }

  if (!plans) return <div className="text-slate-400 text-center py-16">Loading…</div>;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-slate-800">Subscription plans</h2>
        <button onClick={() => setShowForm((s) => !s)} className="text-sm font-semibold bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg">
          {showForm ? 'Cancel' : '+ Add plan'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          {error && <div className="bg-rose-50 text-rose-700 text-sm px-3 py-2 rounded-lg">{error}</div>}
          <Field label="Plan name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Price (₹)" type="number" value={form.price} onChange={(v) => setForm({ ...form, price: v })} required />
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Billing cycle</label>
              <select value={form.billing_cycle} onChange={(e) => setForm({ ...form, billing_cycle: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                <option value="MONTHLY">Monthly</option>
                <option value="QUARTERLY">Quarterly</option>
                <option value="YEARLY">Yearly</option>
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Liters per delivery" type="number" value={form.liters_per_delivery} onChange={(v) => setForm({ ...form, liters_per_delivery: v })} />
            <Field label="Deliveries per cycle" type="number" value={form.deliveries_per_cycle} onChange={(v) => setForm({ ...form, deliveries_per_cycle: v })} />
          </div>
          <button disabled={saving} className="bg-cyan-600 hover:bg-cyan-700 disabled:opacity-60 text-white font-semibold px-5 py-2.5 rounded-lg text-sm">
            {saving ? 'Saving…' : 'Save plan'}
          </button>
        </form>
      )}

      <div className="mt-4 grid sm:grid-cols-2 gap-4">
        {plans.length === 0 && <p className="text-slate-400 text-sm">No subscription plans yet.</p>}
        {plans.map((p) => (
          <div key={p.id} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-start justify-between">
              <h3 className="font-semibold text-slate-800 text-sm">{p.name}</h3>
              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${p.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                {p.active ? 'Active' : 'Inactive'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">{p.description}</p>
            <p className="font-bold text-slate-800 mt-2">₹{p.price.toLocaleString('en-IN')} / {p.billing_cycle.toLowerCase()}</p>
            <div className="flex gap-2 mt-3">
              <button onClick={() => toggleActive(p)} className="flex-1 text-xs font-semibold border border-slate-300 rounded-lg py-2 hover:bg-slate-50">
                {p.active ? 'Deactivate' : 'Activate'}
              </button>
              <button onClick={() => remove(p)} className="flex-1 text-xs font-semibold border border-rose-200 text-rose-600 rounded-lg py-2 hover:bg-rose-50">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', required }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500" />
    </div>
  );
}
