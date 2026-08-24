import { Link } from 'react-router-dom';
import StarRating from './StarRating';
import PurityBadge from './PurityBadge';

export default function VendorCard({ vendor }) {
  return (
    <Link
      to={`/vendors/${vendor.id}`}
      className="group block bg-white rounded-2xl border border-slate-200 hover:border-cyan-300 hover:shadow-lg transition p-5"
    >
      <div className="flex items-start gap-4">
        <div
          className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl font-bold text-white shrink-0"
          style={{ backgroundColor: vendor.avatar_color || '#0891b2' }}
        >
          {vendor.business_name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-slate-800 group-hover:text-cyan-700 truncate">{vendor.business_name}</h3>
            {vendor.distance_km != null && (
              <span className="text-xs font-semibold text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded-full shrink-0">
                {vendor.distance_km} km
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-0.5">{vendor.city}</p>
          <div className="mt-2">
            <StarRating value={vendor.avg_rating} count={vendor.review_count} />
          </div>
        </div>
      </div>
      <p className="text-sm text-slate-600 mt-3 line-clamp-2">{vendor.description}</p>
      <div className="mt-3 flex items-center justify-between flex-wrap gap-2">
        <PurityBadge tds={vendor.latest_purity?.tds_ppm} />
        <span className="text-xs text-slate-400">
          {vendor.product_count} products · {vendor.plan_count} plans
        </span>
      </div>
    </Link>
  );
}
