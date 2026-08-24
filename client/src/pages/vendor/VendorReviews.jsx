import { useEffect, useState } from 'react';
import api from '../../api/client';
import StarRating from '../../components/StarRating';

export default function VendorReviews() {
  const [reviews, setReviews] = useState(null);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const { data } = await api.get('/vendor/reviews');
    setReviews(data.reviews);
  }

  async function submitReply(id) {
    setBusyId(id);
    try {
      await api.put(`/vendor/reviews/${id}/reply`, { reply: replyDrafts[id] });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  if (!reviews) return <div className="text-slate-400 text-center py-16">Loading…</div>;

  return (
    <div>
      <h2 className="font-bold text-slate-800">Customer feedback</h2>
      <div className="mt-4 space-y-3">
        {reviews.length === 0 && <p className="text-slate-400 text-sm">No reviews yet.</p>}
        {reviews.map((r) => (
          <div key={r.id} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-800 text-sm">{r.customer_name}</span>
              <StarRating value={r.rating} />
            </div>
            {r.comment && <p className="text-sm text-slate-600 mt-2">{r.comment}</p>}
            <p className="text-xs text-slate-400 mt-1">{new Date(r.created_at).toLocaleString('en-IN')}</p>

            {r.vendor_reply ? (
              <div className="mt-3 bg-slate-50 rounded-lg p-3 text-sm">
                <span className="font-semibold text-slate-700">Your reply: </span>
                <span className="text-slate-600">{r.vendor_reply}</span>
              </div>
            ) : (
              <div className="mt-3 flex gap-2">
                <input
                  value={replyDrafts[r.id] || ''}
                  onChange={(e) => setReplyDrafts({ ...replyDrafts, [r.id]: e.target.value })}
                  placeholder="Write a reply…"
                  className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <button
                  disabled={!replyDrafts[r.id] || busyId === r.id}
                  onClick={() => submitReply(r.id)}
                  className="text-xs font-semibold bg-cyan-600 hover:bg-cyan-700 disabled:opacity-60 text-white px-3 py-1.5 rounded-lg"
                >
                  Reply
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
