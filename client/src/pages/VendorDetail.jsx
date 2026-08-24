import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import PurityBadge from '../components/PurityBadge';
import MapView from '../components/MapView';

const TABS = ['Products', 'Subscription plans', 'Purity readings', 'Reviews'];

export default function VendorDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('Products');
  const [cart, setCart] = useState({}); // productId -> qty
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [subscribePlan, setSubscribePlan] = useState(null);
  const [address, setAddress] = useState('');
  const [coords, setCoords] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [placeError, setPlaceError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);
  const [placedSub, setPlacedSub] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function load() {
    try {
      const { data } = await api.get(`/vendors/${id}`);
      setData(data);
    } catch (err) {
      setError(err.message);
    }
  }

  function detectLocation() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    });
  }

  function updateCart(productId, delta) {
    setCart((c) => {
      const next = Math.max(0, (c[productId] || 0) + delta);
      const copy = { ...c };
      if (next === 0) delete copy[productId];
      else copy[productId] = next;
      return copy;
    });
  }

  const cartItems = data?.products.filter((p) => cart[p.id]) || [];
  const cartTotal = cartItems.reduce((sum, p) => sum + p.price * cart[p.id], 0);

  function startCheckout() {
    if (!user) return navigate('/login', { state: { from: `/vendors/${id}` } });
    setPlaceError('');
    setPlacedOrder(null);
    setCheckoutOpen(true);
  }

  function startSubscribe(plan) {
    if (!user) return navigate('/login', { state: { from: `/vendors/${id}` } });
    setPlaceError('');
    setPlacedSub(null);
    setSubscribePlan(plan);
  }

  async function submitOrder(e) {
    e.preventDefault();
    if (!coords) return setPlaceError('Please detect or enter delivery coordinates.');
    setPlacing(true);
    setPlaceError('');
    try {
      const items = cartItems.map((p) => ({ product_id: p.id, qty: cart[p.id] }));
      const { data: res } = await api.post('/orders', {
        vendor_id: Number(id),
        items,
        delivery_address: address,
        lat: coords.lat,
        lng: coords.lng,
      });
      setPlacedOrder(res.order);
      setCart({});
    } catch (err) {
      setPlaceError(err.message);
    } finally {
      setPlacing(false);
    }
  }

  async function submitSubscribe(e) {
    e.preventDefault();
    if (!coords) return setPlaceError('Please detect or enter delivery coordinates.');
    setPlacing(true);
    setPlaceError('');
    try {
      const { data: res } = await api.post('/subscriptions', {
        vendor_id: Number(id),
        plan_id: subscribePlan.id,
        delivery_address: address,
        lat: coords.lat,
        lng: coords.lng,
      });
      setPlacedSub(res.subscription);
    } catch (err) {
      setPlaceError(err.message);
    } finally {
      setPlacing(false);
    }
  }

  async function submitReview(e) {
    e.preventDefault();
    setReviewMsg('');
    try {
      await api.post('/reviews', { vendor_id: Number(id), rating: reviewForm.rating, comment: reviewForm.comment });
      setReviewMsg('Thanks! Your feedback was posted.');
      setReviewForm({ rating: 5, comment: '' });
      load();
    } catch (err) {
      setReviewMsg(err.message);
    }
  }

  if (error) return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-rose-600">{error}</div>;
  if (!data) return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-slate-400">Loading vendor…</div>;

  const { vendor, products, plans, purity, reviews } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row gap-6">
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold text-white shrink-0"
          style={{ backgroundColor: vendor.avatar_color }}
        >
          {vendor.business_name.charAt(0)}
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-800">{vendor.business_name}</h1>
            <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-semibold">Verified tie-up</span>
          </div>
          <p className="text-slate-500 text-sm mt-1">{vendor.address}, {vendor.city}</p>
          <div className="mt-2 flex items-center gap-4 flex-wrap">
            <StarRating value={vendor.avg_rating} count={vendor.review_count} />
            <PurityBadge tds={purity[0]?.tds_ppm} />
          </div>
          <p className="text-slate-600 text-sm mt-3 max-w-2xl">{vendor.description}</p>
        </div>
        <div className="sm:w-56 h-40 rounded-xl overflow-hidden border border-slate-200 shrink-0">
          <MapView markers={[{ lat: vendor.lat, lng: vendor.lng, type: 'vendor', label: vendor.business_name }]} height="100%" zoom={13} />
        </div>
      </div>

      <div className="mt-6 flex gap-1 overflow-x-auto border-b border-slate-200">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 -mb-px transition ${
              tab === t ? 'border-cyan-600 text-cyan-700' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {t} {t === 'Reviews' && `(${reviews.length})`}
          </button>
        ))}
      </div>

      {tab === 'Products' && (
        <div className="mt-6 grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
            {products.length === 0 && <p className="text-slate-400 text-sm">No products listed yet.</p>}
            {products.map((p) => (
              <div key={p.id} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-slate-800 text-sm">{p.name}</h3>
                  <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full shrink-0">
                    {p.type.charAt(0) + p.type.slice(1).toLowerCase()}{p.volume_liters ? ` · ${p.volume_liters}L` : ''}
                  </span>
                </div>
                {p.source_type && <p className="text-xs text-slate-400 mt-1">{p.source_type}</p>}
                {p.purity_tds_output != null && <div className="mt-2"><PurityBadge tds={p.purity_tds_output} /></div>}
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-bold text-slate-800">
                    ₹{p.price.toLocaleString('en-IN')}
                    {p.deposit_amount ? <span className="text-xs font-normal text-slate-400"> +₹{p.deposit_amount} deposit</span> : ''}
                  </span>
                  <div className="flex items-center gap-2">
                    {cart[p.id] ? (
                      <>
                        <button onClick={() => updateCart(p.id, -1)} className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 font-bold">−</button>
                        <span className="w-5 text-center text-sm font-semibold">{cart[p.id]}</span>
                        <button onClick={() => updateCart(p.id, 1)} className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 font-bold">+</button>
                      </>
                    ) : (
                      <button onClick={() => updateCart(p.id, 1)} className="text-xs font-semibold bg-cyan-600 hover:bg-cyan-700 text-white px-3 py-1.5 rounded-lg">
                        Add
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 h-fit sticky top-20">
            <h3 className="font-bold text-slate-800">Your order</h3>
            {cartItems.length === 0 ? (
              <p className="text-sm text-slate-400 mt-3">Add products to place an order.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {cartItems.map((p) => (
                  <div key={p.id} className="flex justify-between text-sm">
                    <span className="text-slate-600">{p.name} × {cart[p.id]}</span>
                    <span className="font-medium">₹{(p.price * cart[p.id]).toLocaleString('en-IN')}</span>
                  </div>
                ))}
                <div className="flex justify-between font-bold pt-2 border-t border-slate-100">
                  <span>Total</span>
                  <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
                <button onClick={startCheckout} className="w-full mt-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-2.5 rounded-lg">
                  Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'Subscription plans' && (
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {plans.length === 0 && <p className="text-slate-400 text-sm">No subscription plans yet.</p>}
          {plans.map((pl) => (
            <div key={pl.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
              <h3 className="font-bold text-slate-800">{pl.name}</h3>
              <p className="text-sm text-slate-500 mt-1 flex-1">{pl.description}</p>
              {pl.liters_per_delivery && (
                <p className="text-xs text-slate-400 mt-2">{pl.deliveries_per_cycle}× {pl.liters_per_delivery}L deliveries / {pl.billing_cycle.toLowerCase()}</p>
              )}
              <div className="mt-4 flex items-center justify-between">
                <span className="font-bold text-slate-800">₹{pl.price.toLocaleString('en-IN')}<span className="text-xs font-normal text-slate-400">/{pl.billing_cycle.toLowerCase()}</span></span>
                <button onClick={() => startSubscribe(pl)} className="text-xs font-semibold bg-cyan-600 hover:bg-cyan-700 text-white px-3 py-2 rounded-lg">
                  Subscribe
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'Purity readings' && (
        <div className="mt-6 bg-white border border-slate-200 rounded-xl p-5">
          {purity.length === 0 ? (
            <p className="text-slate-400 text-sm">No purity readings published yet.</p>
          ) : (
            <div className="space-y-3">
              {purity.map((r) => (
                <div key={r.id} className="flex items-center justify-between border-b border-slate-100 last:border-0 pb-3 last:pb-0">
                  <div>
                    <PurityBadge tds={r.tds_ppm} />
                    {r.ph_level != null && <span className="text-xs text-slate-400 ml-2">pH {r.ph_level}</span>}
                    {r.notes && <p className="text-xs text-slate-400 mt-1">{r.notes}</p>}
                  </div>
                  <span className="text-xs text-slate-400">{new Date(r.recorded_at).toLocaleDateString('en-IN')}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'Reviews' && (
        <div className="mt-6 grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {reviews.length === 0 && <p className="text-slate-400 text-sm">No reviews yet — be the first!</p>}
            {reviews.map((r) => (
              <div key={r.id} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800 text-sm">{r.customer_name}</span>
                  <StarRating value={r.rating} />
                </div>
                {r.comment && <p className="text-sm text-slate-600 mt-2">{r.comment}</p>}
                {r.vendor_reply && (
                  <div className="mt-2 bg-slate-50 rounded-lg p-3 text-sm">
                    <span className="font-semibold text-slate-700">Vendor reply: </span>
                    <span className="text-slate-600">{r.vendor_reply}</span>
                  </div>
                )}
                <p className="text-xs text-slate-400 mt-2">{new Date(r.created_at).toLocaleDateString('en-IN')}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 h-fit">
            <h3 className="font-bold text-slate-800">Leave feedback</h3>
            {!user ? (
              <p className="text-sm text-slate-500 mt-2">
                <Link to="/login" state={{ from: `/vendors/${id}` }} className="text-cyan-700 font-semibold">Log in</Link> to leave a review.
              </p>
            ) : user.role !== 'CUSTOMER' ? (
              <p className="text-sm text-slate-500 mt-2">Only customer accounts can leave reviews.</p>
            ) : (
              <form onSubmit={submitReview} className="mt-3 space-y-3">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button type="button" key={n} onClick={() => setReviewForm({ ...reviewForm, rating: n })}
                      className={`text-2xl ${n <= reviewForm.rating ? 'text-amber-500' : 'text-slate-300'}`}>★</button>
                  ))}
                </div>
                <textarea
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  rows={3}
                  placeholder="How was your experience?"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <button className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-2 rounded-lg text-sm">Post review</button>
                {reviewMsg && <p className="text-xs text-slate-500">{reviewMsg}</p>}
              </form>
            )}
          </div>
        </div>
      )}

      {/* ---- Checkout modal ---- */}
      {checkoutOpen && (
        <Modal onClose={() => setCheckoutOpen(false)} title={placedOrder ? 'Order placed!' : 'Checkout'}>
          {placedOrder ? (
            <OrderSuccess order={placedOrder} onClose={() => setCheckoutOpen(false)} />
          ) : (
            <CheckoutForm
              total={cartTotal}
              address={address}
              setAddress={setAddress}
              coords={coords}
              detectLocation={detectLocation}
              setCoords={setCoords}
              onSubmit={submitOrder}
              placing={placing}
              error={placeError}
            />
          )}
        </Modal>
      )}

      {/* ---- Subscribe modal ---- */}
      {subscribePlan && (
        <Modal onClose={() => setSubscribePlan(null)} title={placedSub ? 'Subscribed!' : `Subscribe — ${subscribePlan.name}`}>
          {placedSub ? (
            <div className="text-center py-4">
              <div className="text-4xl">🎉</div>
              <p className="mt-3 text-slate-600 text-sm">Your subscription is active. Next delivery: {new Date(placedSub.next_delivery_date).toLocaleDateString('en-IN')}</p>
              <div className="flex gap-2 mt-4">
                <button onClick={() => setSubscribePlan(null)} className="flex-1 border border-slate-300 rounded-lg py-2 text-sm font-semibold">Close</button>
                <Link to="/account/subscriptions" className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg py-2 text-sm font-semibold text-center">
                  View subscriptions
                </Link>
              </div>
            </div>
          ) : (
            <CheckoutForm
              total={subscribePlan.price}
              totalLabel={`${subscribePlan.billing_cycle} price`}
              address={address}
              setAddress={setAddress}
              coords={coords}
              detectLocation={detectLocation}
              setCoords={setCoords}
              onSubmit={submitSubscribe}
              placing={placing}
              error={placeError}
              submitLabel="Confirm subscription"
            />
          )}
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg text-slate-800">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl leading-none">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function CheckoutForm({ total, totalLabel = 'Total', address, setAddress, coords, detectLocation, setCoords, onSubmit, placing, error, submitLabel = 'Place order (mock payment)' }) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && <div className="bg-rose-50 text-rose-700 text-sm px-3 py-2 rounded-lg">{error}</div>}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Delivery address</label>
        <textarea required value={address} onChange={(e) => setAddress(e.target.value)} rows={2}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500" />
      </div>
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-600">Delivery location</span>
          <button type="button" onClick={detectLocation} className="text-xs font-semibold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 px-2.5 py-1 rounded-full">
            📍 Use my location
          </button>
        </div>
        {coords ? (
          <p className="text-xs text-slate-500 mt-1">{coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}</p>
        ) : (
          <p className="text-xs text-slate-400 mt-1">Not set yet.</p>
        )}
      </div>
      <div className="flex justify-between text-sm font-semibold">
        <span>{totalLabel}</span>
        <span>₹{total.toLocaleString('en-IN')}</span>
      </div>
      <p className="text-xs text-slate-400">Payment runs on a mock test-mode gateway for this demo — no real charge occurs.</p>
      <button disabled={placing} className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg">
        {placing ? 'Processing…' : submitLabel}
      </button>
    </form>
  );
}

function OrderSuccess({ order, onClose }) {
  return (
    <div className="text-center py-2">
      <div className="text-4xl">✅</div>
      <p className="mt-3 text-slate-600 text-sm">Order #{order.id} confirmed — total ₹{order.total_amount.toLocaleString('en-IN')}.</p>
      <div className="flex gap-2 mt-4">
        <button onClick={onClose} className="flex-1 border border-slate-300 rounded-lg py-2 text-sm font-semibold">Close</button>
        <Link to={`/account/orders/${order.id}`} className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg py-2 text-sm font-semibold text-center">
          Track order
        </Link>
      </div>
    </div>
  );
}
