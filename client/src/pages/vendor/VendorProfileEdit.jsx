import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/client';

export default function VendorProfileEdit() {
  const { vendor, setVendor } = useAuth();
  const [form, setForm] = useState({
    business_name: vendor?.business_name || '',
    description: vendor?.description || '',
    address: vendor?.address || '',
    city: vendor?.city || '',
    lat: vendor?.lat ?? '',
    lng: vendor?.lng ?? '',
    gst_number: vendor?.gst_number || '',
    service_radius_km: vendor?.service_radius_km ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [locating, setLocating] = useState(false);

  function detectLocation() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({ ...f, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) }));
        setLocating(false);
      },
      () => setLocating(false)
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const payload = {
        ...form,
        lat: form.lat === '' ? undefined : parseFloat(form.lat),
        lng: form.lng === '' ? undefined : parseFloat(form.lng),
        service_radius_km: form.service_radius_km === '' ? undefined : parseFloat(form.service_radius_km),
      };
      const { data } = await api.put('/vendor/profile', payload);
      setVendor(data.vendor);
      setMessage('Profile updated.');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-2xl">
      <h2 className="font-bold text-slate-800">Business profile</h2>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {message && <div className="bg-cyan-50 text-cyan-800 text-sm px-3 py-2 rounded-lg">{message}</div>}
        <Field label="Business name" value={form.business_name} onChange={(v) => setForm({ ...form, business_name: v })} />
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
          <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500" />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} />
          <Field label="City" value={form.city} onChange={(v) => setForm({ ...form, city: v })} />
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-slate-700">Shop location</label>
            <button type="button" onClick={detectLocation} disabled={locating}
              className="text-xs font-semibold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 px-3 py-1.5 rounded-full">
              {locating ? 'Detecting…' : '📍 Detect my location'}
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 mt-3">
            <Field label="Latitude" value={form.lat} onChange={(v) => setForm({ ...form, lat: v })} />
            <Field label="Longitude" value={form.lng} onChange={(v) => setForm({ ...form, lng: v })} />
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="GST number" value={form.gst_number} onChange={(v) => setForm({ ...form, gst_number: v })} />
          <Field label="Service radius (km)" value={form.service_radius_km} onChange={(v) => setForm({ ...form, service_radius_km: v })} />
        </div>
        <button disabled={saving} className="bg-cyan-600 hover:bg-cyan-700 disabled:opacity-60 text-white font-semibold px-5 py-2.5 rounded-lg text-sm">
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500" />
    </div>
  );
}
