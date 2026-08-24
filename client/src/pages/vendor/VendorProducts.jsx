import { useEffect, useState } from 'react';
import api from '../../api/client';

const EMPTY = { name: '', type: 'CAN', volume_liters: '', price: '', deposit_amount: '', purity_tds_output: '', source_type: '', description: '' };

export default function VendorProducts() {
  const [products, setProducts] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const { data } = await api.get('/vendor/products');
    setProducts(data.products);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/vendor/products', {
        ...form,
        price: parseFloat(form.price),
        volume_liters: form.volume_liters ? parseFloat(form.volume_liters) : undefined,
        deposit_amount: form.deposit_amount ? parseFloat(form.deposit_amount) : undefined,
        purity_tds_output: form.purity_tds_output ? parseFloat(form.purity_tds_output) : undefined,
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

  async function toggleStock(p) {
    await api.put(`/vendor/products/${p.id}`, { in_stock: !p.in_stock });
    load();
  }

  async function remove(p) {
    if (!confirm(`Delete "${p.name}"?`)) return;
    await api.delete(`/vendor/products/${p.id}`);
    load();
  }

  if (!products) return <div className="text-slate-400 text-center py-16">Loading…</div>;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-slate-800">Products</h2>
        <button onClick={() => setShowForm((s) => !s)} className="text-sm font-semibold bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg">
          {showForm ? 'Cancel' : '+ Add product'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          {error && <div className="bg-rose-50 text-rose-700 text-sm px-3 py-2 rounded-lg">{error}</div>}
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Name (e.g. 20L Water Can)" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                <option value="CAN">Water can / jar (refillable)</option>
                <option value="BOTTLE">Water bottle (sealed)</option>
                <option value="CASE">Bottle case / pack</option>
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="Volume (liters)" type="number" value={form.volume_liters} onChange={(v) => setForm({ ...form, volume_liters: v })} />
            <Field label="Price (₹)" type="number" value={form.price} onChange={(v) => setForm({ ...form, price: v })} required />
            <Field label="Deposit (₹, refundable — cans only)" type="number" value={form.deposit_amount} onChange={(v) => setForm({ ...form, deposit_amount: v })} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="TDS reading (ppm)" type="number" value={form.purity_tds_output} onChange={(v) => setForm({ ...form, purity_tds_output: v })} />
            <Field label="Source / purification method" value={form.source_type} onChange={(v) => setForm({ ...form, source_type: v })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500" />
          </div>
          <button disabled={saving} className="bg-cyan-600 hover:bg-cyan-700 disabled:opacity-60 text-white font-semibold px-5 py-2.5 rounded-lg text-sm">
            {saving ? 'Saving…' : 'Save product'}
          </button>
        </form>
      )}

      <div className="mt-4 grid sm:grid-cols-2 gap-4">
        {products.length === 0 && <p className="text-slate-400 text-sm">No products yet — add your first one above.</p>}
        {products.map((p) => (
          <div key={p.id} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-start justify-between">
              <h3 className="font-semibold text-slate-800 text-sm">{p.name}</h3>
              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${p.in_stock ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                {p.in_stock ? 'In stock' : 'Out of stock'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {p.type.charAt(0) + p.type.slice(1).toLowerCase()}{p.volume_liters ? ` · ${p.volume_liters}L` : ''} {p.source_type ? `· ${p.source_type}` : ''}
            </p>
            <p className="font-bold text-slate-800 mt-2">
              ₹{p.price.toLocaleString('en-IN')}
              {p.deposit_amount ? <span className="text-xs font-normal text-slate-400"> + ₹{p.deposit_amount} deposit</span> : ''}
            </p>
            <div className="flex gap-2 mt-3">
              <button onClick={() => toggleStock(p)} className="flex-1 text-xs font-semibold border border-slate-300 rounded-lg py-2 hover:bg-slate-50">
                {p.in_stock ? 'Mark out of stock' : 'Mark in stock'}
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
