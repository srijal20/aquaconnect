import { useEffect, useState } from 'react';
import api from '../../api/client';
import PurityBadge from '../../components/PurityBadge';

const EMPTY = { tds_ppm: '', ph_level: '', source: '', notes: '', product_id: '' };

export default function VendorPurity() {
  const [readings, setReadings] = useState(null);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    load();
    api.get('/vendor/products').then(({ data }) => setProducts(data.products));
  }, []);

  async function load() {
    const { data } = await api.get('/vendor/purity');
    setReadings(data.readings);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/vendor/purity', {
        tds_ppm: parseFloat(form.tds_ppm),
        ph_level: form.ph_level ? parseFloat(form.ph_level) : undefined,
        source: form.source || undefined,
        notes: form.notes || undefined,
        product_id: form.product_id ? parseInt(form.product_id) : undefined,
      });
      setForm(EMPTY);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!readings) return <div className="text-slate-400 text-center py-16">Loading…</div>;

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <h2 className="font-bold text-slate-800">Purity reading history</h2>
        <p className="text-sm text-slate-500 mt-1">Publish real TDS/pH test results so customers can see your water quality before ordering.</p>
        <div className="mt-4 space-y-2">
          {readings.length === 0 && <p className="text-slate-400 text-sm">No readings logged yet.</p>}
          {readings.map((r) => (
            <div key={r.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between flex-wrap gap-2">
              <div>
                <PurityBadge tds={r.tds_ppm} />
                {r.ph_level != null && <span className="text-xs text-slate-400 ml-2">pH {r.ph_level}</span>}
                {r.source && <p className="text-xs text-slate-400 mt-1">Source: {r.source}</p>}
                {r.notes && <p className="text-xs text-slate-500 mt-1">{r.notes}</p>}
              </div>
              <span className="text-xs text-slate-400">{new Date(r.recorded_at).toLocaleString('en-IN')}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-bold text-slate-800">Log a new reading</h2>
        <form onSubmit={handleSubmit} className="mt-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          {error && <div className="bg-rose-50 text-rose-700 text-sm px-3 py-2 rounded-lg">{error}</div>}
          <Field label="TDS (ppm)" type="number" value={form.tds_ppm} onChange={(v) => setForm({ ...form, tds_ppm: v })} required />
          <Field label="pH level" type="number" value={form.ph_level} onChange={(v) => setForm({ ...form, ph_level: v })} />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Linked product (optional)</label>
            <select value={form.product_id} onChange={(e) => setForm({ ...form, product_id: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
              <option value="">General reading</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <Field label="Source (e.g. digital TDS meter)" value={form.source} onChange={(v) => setForm({ ...form, source: v })} />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
            <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500" />
          </div>
          <button disabled={saving} className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm">
            {saving ? 'Saving…' : 'Publish reading'}
          </button>
        </form>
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
