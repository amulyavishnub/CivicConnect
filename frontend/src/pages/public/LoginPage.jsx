import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, AlertCircle, UserCheck } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import { useAuth } from '../../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Citizen Demo', email: 'citizen@civicconnect.gov', password: 'Password123!', role: 'Citizen' },
  { label: 'Authority Demo (Roads)', email: 'roads.officer@civicconnect.gov', password: 'Password123!', role: 'Authority' },
  { label: 'Admin Demo', email: 'admin@civicconnect.gov', password: 'Password123!', role: 'Administrator' },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      navigate(getDashboardPath(loggedUser.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (acc) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setError('');
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md space-y-6">
          <div className="card p-8">
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#0f1f3d] text-teal-400">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h1 className="mt-4 text-2xl font-bold text-[#0f1f3d]">Sign in to CivicConnect</h1>
              <p className="mt-1 text-sm text-slate-500">
                Access your Citizen, Municipal Authority, or Admin portal
              </p>
            </div>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                {submitting ? 'Authenticating...' : 'Sign In'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              New citizen?{' '}
              <Link to="/register" className="font-semibold text-teal-700 hover:underline">
                Create a citizen account
              </Link>
            </p>
          </div>

          {/* Seeded Demo Credentials Card */}
          <div className="card border-teal-200 bg-teal-50/40 p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-800">
              <UserCheck className="h-4 w-4" />
              Quick Demo Credentials (Seeded Accounts)
            </div>
            <div className="mt-3 space-y-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => fillDemo(acc)}
                  className="flex w-full items-center justify-between rounded-lg border border-teal-200 bg-white px-3 py-2 text-left text-xs transition hover:border-teal-400"
                >
                  <div>
                    <p className="font-semibold text-slate-800">{acc.label}</p>
                    <p className="text-slate-500">{acc.email}</p>
                  </div>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                    Use
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
