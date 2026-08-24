// TDS (ppm) rule of thumb: <50 excellent, 50-150 good, 150-300 fair, >300 poor
export default function PurityBadge({ tds }) {
  if (tds == null) return <span className="text-slate-400 text-xs">No reading yet</span>;
  let style = 'bg-emerald-100 text-emerald-700 border-emerald-200';
  let label = 'Excellent purity';
  if (tds >= 300) {
    style = 'bg-rose-100 text-rose-700 border-rose-200';
    label = 'Poor purity';
  } else if (tds >= 150) {
    style = 'bg-amber-100 text-amber-700 border-amber-200';
    label = 'Fair purity';
  } else if (tds >= 50) {
    style = 'bg-sky-100 text-sky-700 border-sky-200';
    label = 'Good purity';
  }
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${style}`}>
      💧 {tds} ppm TDS · {label}
    </span>
  );
}
