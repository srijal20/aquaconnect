import { useEffect, useState, useCallback } from 'react';
import api from '../api/client';
import VendorCard from '../components/VendorCard';
import MapView from '../components/MapView';

const PUNE_CENTER = { lat: 18.5204, lng: 73.8567 };

export default function VendorDiscovery() {
  const [coords, setCoords] = useState(null);
  const [locStatus, setLocStatus] = useState('idle'); // idle | locating | granted | denied
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [radius, setRadius] = useState('');
  const [sort, setSort] = useState('distance');

  const fetchVendors = useCallback(async (loc) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (loc) {
        params.set('lat', loc.lat);
        params.set('lng', loc.lng);
      }
      if (radius) params.set('radius', radius);
      if (search) params.set('search', search);
      if (sort) params.set('sort', sort);
      const { data } = await api.get(`/vendors?${params.toString()}`);
      setVendors(data.vendors);
    } catch {
      setVendors([]);
    } finally {
      setLoading(false);
    }
  }, [radius, search, sort]);

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocStatus('denied');
      fetchVendors(PUNE_CENTER);
      return;
    }
    setLocStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(loc);
        setLocStatus('granted');
        fetchVendors(loc);
      },
      () => {
        setLocStatus('denied');
        fetchVendors(PUNE_CENTER);
      },
      { timeout: 6000 }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchVendors(coords || PUNE_CENTER);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [radius, sort]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    fetchVendors(coords || PUNE_CENTER);
  }

  const markers = [
    ...(coords ? [{ lat: coords.lat, lng: coords.lng, type: 'you', label: 'Your location' }] : []),
    ...vendors
      .filter((v) => v.lat != null && v.lng != null)
      .map((v) => ({ lat: v.lat, lng: v.lng, type: 'vendor', label: v.business_name, sub: v.city })),
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Find water can & bottle sellers</h1>
          <p className="text-slate-500 text-sm mt-1">
            {locStatus === 'locating' && 'Detecting your location…'}
            {locStatus === 'granted' && 'Showing sellers near your current location.'}
            {locStatus === 'denied' && 'Location not shared — showing sellers around Pune. Enable location for distance-based results.'}
          </p>
        </div>
        <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full sm:w-auto">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vendor or area…"
            className="flex-1 sm:w-64 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
          <button className="bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-semibold px-4 py-2 rounded-lg">Search</button>
        </form>
      </div>

      <div className="flex flex-wrap gap-3 mt-5">
        <select value={radius} onChange={(e) => setRadius(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm">
          <option value="">Any distance</option>
          <option value="3">Within 3 km</option>
          <option value="5">Within 5 km</option>
          <option value="10">Within 10 km</option>
          <option value="20">Within 20 km</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm">
          <option value="distance">Sort: Nearest first</option>
          <option value="rating">Sort: Highest rated</option>
        </select>
      </div>

      <div className="mt-6 grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 h-[420px] lg:h-auto rounded-2xl overflow-hidden border border-slate-200">
          <MapView markers={markers} height="100%" />
        </div>

        <div className="lg:col-span-3">
          {loading ? (
            <div className="text-center text-slate-400 py-16">Loading vendors…</div>
          ) : vendors.length === 0 ? (
            <div className="text-center text-slate-400 py-16">No vendors match your filters yet.</div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {vendors.map((v) => <VendorCard key={v.id} vendor={v} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
