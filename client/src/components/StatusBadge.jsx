const STYLES = {
  PENDING: 'bg-amber-100 text-amber-700 border-amber-200',
  APPROVED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-rose-100 text-rose-700 border-rose-200',
  SUSPENDED: 'bg-slate-200 text-slate-700 border-slate-300',
  PLACED: 'bg-sky-100 text-sky-700 border-sky-200',
  CONFIRMED: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  OUT_FOR_DELIVERY: 'bg-amber-100 text-amber-700 border-amber-200',
  DELIVERED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-rose-100 text-rose-700 border-rose-200',
  ACTIVE: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  PAUSED: 'bg-amber-100 text-amber-700 border-amber-200',
  PAID: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  REFUNDED: 'bg-slate-200 text-slate-700 border-slate-300',
  FAILED: 'bg-rose-100 text-rose-700 border-rose-200',
};

const LABELS = {
  OUT_FOR_DELIVERY: 'Out for delivery',
};

export default function StatusBadge({ status }) {
  const style = STYLES[status] || 'bg-slate-100 text-slate-600 border-slate-200';
  const label = LABELS[status] || status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, ' ');
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}>
      {label}
    </span>
  );
}
