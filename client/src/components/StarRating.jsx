export default function StarRating({ value, count, size = 'text-sm' }) {
  if (value == null) {
    return <span className={`text-slate-400 ${size}`}>No ratings yet</span>;
  }
  const full = Math.round(value);
  return (
    <span className={`inline-flex items-center gap-1 ${size}`}>
      <span className="text-amber-500 tracking-tighter">
        {'★'.repeat(full)}
        <span className="text-slate-300">{'★'.repeat(5 - full)}</span>
      </span>
      <span className="text-slate-600 font-medium">{value.toFixed(1)}</span>
      {count != null && <span className="text-slate-400">({count})</span>}
    </span>
  );
}
