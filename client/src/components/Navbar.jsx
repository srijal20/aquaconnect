import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export default function Navbar() {
  const { user, vendor, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/');
    setOpen(false);
  }

  const portalLink =
    user?.role === 'ADMIN' ? '/admin' : user?.role === 'VENDOR' ? '/vendor' : user?.role === 'CUSTOMER' ? '/account' : null;

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-xl text-cyan-700">
          <span className="text-2xl">💧</span> AquaConnect
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link to="/vendors" className="hover:text-cyan-700">Find Vendors</Link>
          <Link to="/vendors" className="hover:text-cyan-700">Subscriptions</Link>
          <Link to="/join-as-vendor" className="hover:text-cyan-700">Partner With Us</Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {!user && (
            <>
              <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-cyan-700 px-3 py-2">
                Log in
              </Link>
              <Link
                to="/register"
                className="text-sm font-semibold bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition"
              >
                Sign up
              </Link>
            </>
          )}
          {user && (
            <>
              {portalLink && (
                <Link to={portalLink} className="text-sm font-semibold text-cyan-700 hover:text-cyan-800 px-3 py-2">
                  {user.role === 'VENDOR' ? 'Vendor Dashboard' : user.role === 'ADMIN' ? 'Admin Dashboard' : 'My Account'}
                </Link>
              )}
              <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
                <span className="text-sm text-slate-500 hidden lg:inline">Hi, {user.name.split(' ')[0]}</span>
                <button onClick={handleLogout} className="text-sm font-medium text-slate-500 hover:text-rose-600 px-2 py-2">
                  Log out
                </button>
              </div>
            </>
          )}
        </div>

        <button className="md:hidden text-2xl" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          ☰
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-200 px-4 py-3 flex flex-col gap-3 bg-white">
          <Link to="/vendors" onClick={() => setOpen(false)}>Find Vendors</Link>
          <Link to="/join-as-vendor" onClick={() => setOpen(false)}>Partner With Us</Link>
          {!user ? (
            <>
              <Link to="/login" onClick={() => setOpen(false)}>Log in</Link>
              <Link to="/register" onClick={() => setOpen(false)} className="font-semibold text-cyan-700">Sign up</Link>
            </>
          ) : (
            <>
              {portalLink && (
                <Link to={portalLink} onClick={() => setOpen(false)} className="font-semibold text-cyan-700">
                  {user.role === 'VENDOR' ? 'Vendor Dashboard' : user.role === 'ADMIN' ? 'Admin Dashboard' : 'My Account'}
                </Link>
              )}
              <button onClick={handleLogout} className="text-left text-rose-600">Log out</button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
