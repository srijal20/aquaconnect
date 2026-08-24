import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect } from 'react';

function makeIcon(emoji, color = '#0891b2') {
  return L.divIcon({
    html: `<div style="background:${color};width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.35);border:2px solid white;">
             <span style="transform:rotate(45deg);font-size:14px;">${emoji}</span>
           </div>`,
    className: '',
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -28],
  });
}

const ICONS = {
  vendor: makeIcon('💧', '#0891b2'),
  customer: makeIcon('🏠', '#4f46e5'),
  agent: makeIcon('🚚', '#f59e0b'),
  you: makeIcon('📍', '#dc2626'),
};

function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (!points || points.length === 0) return;
    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], 13);
      return;
    }
    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds, { padding: [40, 40] });
  }, [JSON.stringify(points), map]);
  return null;
}

export default function MapView({ markers = [], polyline = null, height = '100%', zoom = 12 }) {
  const center = markers[0] ? [markers[0].lat, markers[0].lng] : [18.5204, 73.8567];

  return (
    <div style={{ height, width: '100%' }}>
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {markers.map((m, i) => (
          <Marker key={i} position={[m.lat, m.lng]} icon={ICONS[m.type] || ICONS.vendor}>
            {m.label && (
              <Popup>
                <div className="font-semibold">{m.label}</div>
                {m.sub && <div className="text-xs text-slate-500">{m.sub}</div>}
              </Popup>
            )}
          </Marker>
        ))}
        {polyline && <Polyline positions={polyline} pathOptions={{ color: '#0891b2', weight: 3, dashArray: '6 6' }} />}
        <FitBounds points={markers} />
      </MapContainer>
    </div>
  );
}
