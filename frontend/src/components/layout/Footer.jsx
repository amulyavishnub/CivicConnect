import { Link } from 'react-router-dom';
import { ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#0b172e] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600/20 border border-teal-500/40">
                <ShieldCheck className="h-5 w-5 text-teal-400" />
              </div>
              <span className="text-lg font-bold">CivicConnect</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              A unified civic issue reporting, SLA-tracked resolution, and municipal accountability platform built for modern smart cities.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Platform</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-teal-400">Home</Link></li>
              <li><Link to="/map" className="hover:text-teal-400">Public Issues Map</Link></li>
              <li><Link to="/track" className="hover:text-teal-400">Track Complaint</Link></li>
              <li><Link to="/about" className="hover:text-teal-400">About CivicConnect</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Portals</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/register" className="hover:text-teal-400">Citizen Registration</Link></li>
              <li><Link to="/login" className="hover:text-teal-400">Citizen Sign In</Link></li>
              <li><Link to="/login" className="hover:text-teal-400">Municipal Authority Login</Link></li>
              <li><Link to="/login" className="hover:text-teal-400">Administrator Console</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Municipal Helpdesk</h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-teal-400 shrink-0" />
                <span>Municipal Corporation HQ, Civic Plaza</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-teal-400 shrink-0" />
                <span>Toll-Free Helpline: 1800-220-4500</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-teal-400 shrink-0" />
                <span>support@civicconnect.gov</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} CivicConnect Municipal Platform. SEPM Academic Project.</p>
          <p>Built with transparency, SLA accountability, and open civic data.</p>
        </div>
      </div>
    </footer>
  );
}
