import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import VendorCard from '../components/VendorCard';

const STEPS = [
  { icon: '🔍', title: 'Find nearby sellers', text: 'Search verified purified water sellers around your location on the map.' },
  { icon: '💧', title: 'Compare purity & price', text: 'See real TDS/pH readings, can/bottle prices, and subscription plans side by side.' },
  { icon: '🛒', title: 'Order or subscribe', text: 'Order cans and bottles one-off, or set up a daily/weekly delivery subscription.' },
  { icon: '🚚', title: 'Track your delivery', text: 'Watch your order move from seller to your doorstep in real time.' },
];

export default function Home() {
  const [vendors, setVendors] = useState([]);

  useEffect(() => {
    api.get('/vendors?sort=rating').then(({ data }) => setVendors(data.vendors.slice(0, 3))).catch(() => {});
  }, []);

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-cyan-700 via-cyan-800 to-teal-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-block bg-white/10 text-cyan-100 text-xs font-semibold px-3 py-1 rounded-full mb-4">
              Now live across Pune
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
              Purified water, from a <span className="text-cyan-300">trusted local seller</span> near you.
            </h1>
            <p className="mt-5 text-lg text-cyan-100 max-w-xl">
              AquaConnect ties up local water can & bottle sellers with your neighbourhood — order 5L, 10L or 20L
              cans, subscribe to daily delivery, see real purity readings, and track every order live.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/vendors" className="bg-white text-cyan-800 font-bold px-6 py-3 rounded-xl hover:bg-cyan-50 transition">
                Find sellers near me
              </Link>
              <Link to="/join-as-vendor" className="border border-white/40 text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/10 transition">
                Tie up as a seller
              </Link>
            </div>
            <div className="mt-8 flex gap-8 text-cyan-100 text-sm">
              <div><span className="text-white font-bold text-xl block">50+</span>verified sellers</div>
              <div><span className="text-white font-bold text-xl block">4.6★</span>avg. rating</div>
              <div><span className="text-white font-bold text-xl block">24/7</span>order tracking</div>
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="bg-white/10 backdrop-blur rounded-3xl p-6 border border-white/20">
              <div className="bg-white rounded-2xl p-5 text-slate-800 shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="font-bold">Bhosale Pure Water Suppliers</span>
                  <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-semibold">Verified</span>
                </div>
                <p className="text-sm text-slate-500 mt-1">Kothrud, Pune · 4.7 km away</p>
                <div className="mt-3 inline-flex items-center gap-1.5 bg-sky-50 text-sky-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                  💧 32 ppm TDS · Excellent purity
                </div>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-amber-500">★★★★★ <span className="text-slate-500">4.8</span></span>
                  <span className="text-cyan-700 font-semibold">₹60 / 20L can</span>
                </div>
              </div>
              <div className="mt-4 bg-white/90 rounded-2xl p-4 text-slate-800 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center">🚚</div>
                <div className="flex-1">
                  <p className="text-xs text-slate-500">Order #1042</p>
                  <p className="text-sm font-semibold">Out for delivery — 36% of the way</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <h2 className="text-2xl font-bold text-slate-800 text-center">How AquaConnect works</h2>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((s, i) => (
            <div key={s.title} className="relative bg-white border border-slate-200 rounded-2xl p-6 text-center">
              <div className="text-3xl">{s.icon}</div>
              <h3 className="font-bold text-slate-800 mt-3">{s.title}</h3>
              <p className="text-sm text-slate-500 mt-2">{s.text}</p>
              <span className="absolute -top-3 -left-3 w-7 h-7 rounded-full bg-cyan-600 text-white text-xs font-bold flex items-center justify-center">
                {i + 1}
              </span>
            </div>
          ))}
        </div>
      </section>

      {vendors.length > 0 && (
        <section className="bg-white border-y border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-800">Top-rated water sellers</h2>
              <Link to="/vendors" className="text-cyan-700 font-semibold text-sm">View all →</Link>
            </div>
            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {vendors.map((v) => <VendorCard key={v.id} vendor={v} />)}
            </div>
          </div>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Run a water can or bottle business?</h2>
          <p className="text-slate-500 mt-3">
            Tie up with AquaConnect to reach customers searching in your service area, sell cans, bottles and
            subscriptions, publish your purity readings, and manage deliveries from one dashboard.
          </p>
          <ul className="mt-5 space-y-2 text-sm text-slate-600">
            <li>✅ Free to list — pay only on orders you fulfil</li>
            <li>✅ Admin-verified sellers build customer trust faster</li>
            <li>✅ Built-in feedback & rating system</li>
          </ul>
          <Link to="/join-as-vendor" className="inline-block mt-6 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold px-6 py-3 rounded-xl transition">
            Apply for a tie-up
          </Link>
        </div>
        <div className="bg-gradient-to-br from-cyan-50 to-teal-50 border border-cyan-100 rounded-3xl p-8 text-center">
          <div className="text-5xl">🤝</div>
          <p className="mt-4 text-slate-600">Join local water sellers already growing their delivery business through AquaConnect.</p>
        </div>
      </section>
    </div>
  );
}
