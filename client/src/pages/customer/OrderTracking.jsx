import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import MapView from '../../components/MapView';

const STEPS = ['PLACED', 'CONFIRMED', 'OUT_FOR_DELIVERY', 'DELIVERED'];

export default function OrderTracking() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const intervalRef = useRef(null);

  useEffect(() => {
    load();
    intervalRef.current = setInterval(load, 5000);
    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function load() {
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.order);
    } catch (err) {
      setError(err.message);
      clearInterval(intervalRef.current);
    }
  }

  if (error) return <div className="text-center text-rose-600 py-16">{error}</div>;
  if (!order) return <div className="text-center text-slate-400 py-16">Loading order…</div>;

  const stepIndex = order.status === 'CANCELLED' ? -1 : STEPS.indexOf(order.status);
  const agentPos = order.live_agent_position;

  const markers = [
    { lat: order.vendor.lat, lng: order.vendor.lng, type: 'vendor', label: order.vendor.business_name, sub: 'Vendor' },
    { lat: order.lat, lng: order.lng, type: 'customer', label: 'Delivery address', sub: order.delivery_address },
  ];
  if (agentPos) {
    markers.push({ lat: agentPos.lat, lng: agentPos.lng, type: 'agent', label: 'Delivery agent', sub: `${agentPos.progress}% of the way` });
  }
  const polyline = [[order.vendor.lat, order.vendor.lng], [order.lat, order.lng]];

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-xl font-bold text-slate-800">Order #{order.id}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="text-sm text-slate-500 mt-1">{order.vendor.business_name} · placed {new Date(order.created_at).toLocaleString('en-IN')}</p>

      {order.status !== 'CANCELLED' && (
        <div className="mt-6 bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center">
            {STEPS.map((s, i) => (
              <div key={s} className="flex-1 flex items-center last:flex-none">
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                      i <= stepIndex ? 'bg-cyan-600 text-white' : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {i < stepIndex ? '✓' : i + 1}
                  </div>
                  <span className={`text-[11px] text-center max-w-[80px] ${i <= stepIndex ? 'text-slate-700 font-medium' : 'text-slate-400'}`}>
                    {s.replace(/_/g, ' ')}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-1 ${i < stepIndex ? 'bg-cyan-600' : 'bg-slate-100'}`} />
                )}
              </div>
            ))}
          </div>
          {order.status === 'OUT_FOR_DELIVERY' && agentPos && (
            <p className="text-center text-sm text-amber-600 font-medium mt-4">
              🚚 On the way — {agentPos.progress}% of the route covered (updates automatically)
            </p>
          )}
        </div>
      )}

      <div className="mt-6 grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 h-80 rounded-2xl overflow-hidden border border-slate-200">
          <MapView markers={markers} polyline={polyline} height="100%" />
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <h3 className="font-semibold text-slate-800 text-sm">Items</h3>
            <div className="mt-2 space-y-1 text-sm">
              {order.items.map((i) => (
                <div key={i.id} className="flex justify-between text-slate-600">
                  <span>{i.name_snapshot} × {i.qty}</span>
                  <span>₹{(i.price_snapshot * i.qty).toLocaleString('en-IN')}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold pt-2 border-t border-slate-100">
                <span>Total</span>
                <span>₹{order.total_amount.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-3">Deliver to: {order.delivery_address}</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <h3 className="font-semibold text-slate-800 text-sm">Timeline</h3>
            <div className="mt-3 space-y-3">
              {order.events.map((e) => (
                <div key={e.id} className="flex gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-cyan-600 mt-1.5 shrink-0" />
                  <div>
                    <p className="font-medium text-slate-700">{e.status.replace(/_/g, ' ')}</p>
                    {e.note && <p className="text-slate-500 text-xs">{e.note}</p>}
                    <p className="text-slate-400 text-xs">{new Date(e.created_at).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Link to="/account" className="inline-block mt-6 text-sm text-cyan-700 font-semibold">← Back to my orders</Link>
    </div>
  );
}
