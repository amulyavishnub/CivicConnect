import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-teal-600' : 'text-slate-600 hover:text-[#0f1f3d]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f1f3d] text-white shadow-sm">
            <ShieldCheck className="h-5 w-5 text-teal-400" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-[#0f1f3d]">CivicConnect</span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Smart Municipal Governance
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/map" className={navLinkClass}>
            Public Issues Map
          </NavLink>
          <NavLink to="/track" className={navLinkClass}>
            Track Complaint
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link to={getDashboardPath()} className="btn-teal">
                Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button onClick={handleLogout} className="btn-outline">
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary">
                Report an Issue
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" onClick={() => setOpen(false)} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/map" onClick={() => setOpen(false)} className={navLinkClass}>
              Public Issues Map
            </NavLink>
            <NavLink to="/track" onClick={() => setOpen(false)} className={navLinkClass}>
              Track Complaint
            </NavLink>
            <NavLink to="/about" onClick={() => setOpen(false)} className={navLinkClass}>
              About Us
            </NavLink>
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
              {user ? (
                <>
                  <Link to={getDashboardPath()} onClick={() => setOpen(false)} className="btn-teal">
                    Go to Dashboard
                  </Link>
                  <button onClick={() => { setOpen(false); handleLogout(); }} className="btn-outline">
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="btn-outline">
                    Sign In
                  </Link>
                  <Link to="/register" onClick={() => setOpen(false)} className="btn-primary">
                    Citizen Registration
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
