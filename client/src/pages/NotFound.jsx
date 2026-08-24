import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto text-center py-24 px-4">
      <div className="text-6xl mb-4">💧</div>
      <h1 className="text-2xl font-bold text-slate-800">Page not found</h1>
      <p className="text-slate-500 mt-2">The page you're looking for doesn't exist.</p>
      <Link to="/" className="inline-block mt-6 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold px-5 py-2.5 rounded-lg">
        Back to home
      </Link>
    </div>
  );
}
