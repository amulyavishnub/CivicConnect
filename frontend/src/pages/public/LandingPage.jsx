import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Search,
  Construction,
  Trash2,
  Droplets,
  Waves,
  Lightbulb,
  TrafficCone,
  Building2,
  AlertTriangle,
  Trees,
  CheckCircle2,
  Clock,
  Shield,
  MapPin,
  Sparkles,
  Award,
} from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import IssuesMap from '../../components/map/IssuesMap';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const ISSUE_CATEGORIES = [
  { name: 'Road Damage & Potholes', desc: 'Cracked asphalt, potholes, and damaged sidewalks.', icon: Construction, color: 'text-red-600 bg-red-50' },
  { name: 'Garbage Accumulation', desc: 'Overflowing public bins and missed waste pickup.', icon: Trash2, color: 'text-orange-600 bg-orange-50' },
  { name: 'Water Leakage & Supply', desc: 'Burst mains, pipe leaks, and contaminated water.', icon: Droplets, color: 'text-blue-600 bg-blue-50' },
  { name: 'Drainage & Sewage', desc: 'Blocked stormwater drains and overflowing manholes.', icon: Waves, color: 'text-sky-600 bg-sky-50' },
  { name: 'Broken Streetlights', desc: 'Dark corridors, flickering lamps, and damaged poles.', icon: Lightbulb, color: 'text-amber-600 bg-amber-50' },
  { name: 'Traffic Signal Malfunction', desc: 'Frozen or faulty signals at busy road junctions.', icon: TrafficCone, color: 'text-rose-600 bg-rose-50' },
  { name: 'Public Property Damage', desc: 'Vandalized bus shelters, benches, and civic facilities.', icon: Building2, color: 'text-violet-600 bg-violet-50' },
  { name: 'Illegal Waste Dumping', desc: 'Unauthorized construction rubble and toxic dumping.', icon: AlertTriangle, color: 'text-amber-700 bg-amber-50' },
  { name: 'Park Maintenance', desc: 'Playgrounds, fallen branches, and public green spaces.', icon: Trees, color: 'text-emerald-600 bg-emerald-50' },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Report with Geo-Tag & Photos',
    desc: 'Pin the exact spot on the OpenStreetMap canvas, attach photographs, and get AI-assisted category detection.',
  },
  {
    step: '02',
    title: 'Automated Triage & Assignment',
    desc: 'Municipal administrators verify priority, check duplicates, and route the ticket to the responsible department.',
  },
  {
    step: '03',
    title: 'SLA-Tracked Field Resolution',
    desc: 'Assigned officers update progress notes in real time and upload after-repair photographic proof.',
  },
  {
    step: '04',
    title: 'Citizen Verification & Rating',
    desc: 'Receive instant notifications, inspect before-and-after photos, rate the work, or reopen if unresolved.',
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [publicComplaints, setPublicComplaints] = useState([]);

  useEffect(() => {
    api.get('/analytics/public').then(({ data }) => setStats(data.stats)).catch(() => {});
    api.get('/complaints/public').then(({ data }) => setPublicComplaints(data.complaints || [])).catch(() => {});
  }, []);

  const reportTarget = user?.role === 'citizen' ? '/citizen/report' : '/register';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-[#0b172e] text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1.5 text-xs font-semibold text-teal-300">
                <Shield className="h-3.5 w-3.5" />
                Transparent Municipal Issue Governance
              </div>
              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
                Your City. Your Voice.{' '}
                <span className="text-teal-400">Our Responsibility.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                CivicConnect empowers citizens to report neighborhood infrastructure issues with live map coordinates and photographic evidence—while enabling municipal departments to resolve them under strict SLA timelines.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to={reportTarget}
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-teal-400"
                >
                  Report an Issue
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-900/60 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-slate-400 hover:bg-slate-800"
                >
                  <Search className="h-4 w-4 text-teal-400" />
                  Track Complaint
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-400" /> Unique Complaint ID Tracking
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-teal-400" /> Automatic SLA Escalation
                </span>
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-teal-400" /> Smart Categorization & Duplicate Check
                </span>
              </div>
            </div>

            {/* Live Stats Panel */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
                      Live Municipal Metrics
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-white">Real-Time Database Snapshot</h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" /> Live
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div className="rounded-xl border border-slate-800 bg-[#0f1f3d] p-4">
                    <p className="text-xs text-slate-400">Total Reports</p>
                    <p className="mt-1 text-2xl font-bold text-white">
                      {stats ? stats.totalComplaints : '—'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-[#0f1f3d] p-4">
                    <p className="text-xs text-slate-400">Resolved Cases</p>
                    <p className="mt-1 text-2xl font-bold text-teal-400">
                      {stats ? stats.resolvedComplaints : '—'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-[#0f1f3d] p-4">
                    <p className="text-xs text-slate-400">Resolution Rate</p>
                    <p className="mt-1 text-2xl font-bold text-white">
                      {stats ? `${stats.resolutionRate}%` : '—'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-[#0f1f3d] p-4">
                    <p className="text-xs text-slate-400">Citizen Satisfaction</p>
                    <p className="mt-1 text-2xl font-bold text-amber-400">
                      {stats ? `${stats.avgRating || 0} / 5` : '—'}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-800/60 px-4 py-3 text-xs text-slate-300">
                  <span>Active Municipal Departments</span>
                  <span className="font-bold text-white">{stats ? stats.activeDepartments : '—'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Civic Issue Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Issue Directory</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0f1f3d] sm:text-3xl">
            Civic Problems You Can Report
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Every category is mapped to a specialized municipal engineering or sanitation wing with configurable SLA deadlines.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ISSUE_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <div key={cat.name} className="card p-5 transition hover:border-teal-300 hover:shadow-md">
                <div className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${cat.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{cat.name}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{cat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Workflow Lifecycle</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0f1f3d] sm:text-3xl">
              How CivicConnect Works
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="rounded-xl border border-slate-200 bg-slate-50/70 p-6">
                <span className="font-mono text-sm font-bold text-teal-700">STEP {item.step}</span>
                <h3 className="mt-2 text-base font-bold text-[#0f1f3d]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Public Map Preview */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Open Civic Map</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0f1f3d] sm:text-3xl">
              Public Issues Across the City
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Inspect active and resolved civic reports without exposing citizen personal details.
            </p>
          </div>
          <Link to="/map" className="btn-outline">
            <MapPin className="h-4 w-4 text-teal-600" />
            Explore Full Map
          </Link>
        </div>

        <IssuesMap complaints={publicComplaints} height="420px" />
      </section>

      {/* Platform Benefits */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-6">
              <Shield className="h-7 w-7 text-teal-600" />
              <h3 className="mt-4 text-lg font-bold text-[#0f1f3d]">End-to-End Accountability</h3>
              <p className="mt-2 text-sm text-slate-600">
                Every status transition is timestamped in an immutable audit timeline, accompanied by before-and-after photographic proof.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-6">
              <Clock className="h-7 w-7 text-teal-600" />
              <h3 className="mt-4 text-lg font-bold text-[#0f1f3d]">Duplicate & SLA Intelligence</h3>
              <p className="mt-2 text-sm text-slate-600">
                Geo-radius duplicate detection prevents redundant tickets, while automatic SLA escalation highlights overdue issues.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-6">
              <Award className="h-7 w-7 text-teal-600" />
              <h3 className="mt-4 text-lg font-bold text-[#0f1f3d]">Citizen-Verified Closure</h3>
              <p className="mt-2 text-sm text-slate-600">
                Citizens rate resolved complaints from 1 to 5 stars or reopen cases with valid justification if work is incomplete.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
