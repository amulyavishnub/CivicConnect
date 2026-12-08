import { useState, useEffect } from 'react';
import { ShieldCheck, Building2, Target, Layers, CheckCircle2 } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import api from '../../api/axios';

export default function AboutPage() {
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    api.get('/departments').then(({ data }) => setDepartments(data.departments || [])).catch(() => {});
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <section className="border-b border-slate-200 bg-[#0b172e] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300">
              <ShieldCheck className="h-4 w-4" /> About CivicConnect
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Bridging Citizens and Municipal Governance Through Transparent Technology
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300">
              CivicConnect is a Smart Civic Issue Reporting and Management System designed to replace fragmented phone helplines and paper registers with a real-time, location-aware digital platform.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="card p-6">
            <Target className="h-7 w-7 text-teal-600" />
            <h2 className="mt-4 text-lg font-bold text-[#0f1f3d]">Our Mission</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              To empower every resident to report urban infrastructure issues in under 60 seconds and track municipal response with verifiable evidence.
            </p>
          </div>
          <div className="card p-6">
            <Layers className="h-7 w-7 text-teal-600" />
            <h2 className="mt-4 text-lg font-bold text-[#0f1f3d]">Engineering Rigor</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Built using the Agile Incremental Model with a three-tier MERN architecture, role-based JWT authorization, SLA escalation, and OpenStreetMap geo-indexing.
            </p>
          </div>
          <div className="card p-6">
            <CheckCircle2 className="h-7 w-7 text-teal-600" />
            <h2 className="mt-4 text-lg font-bold text-[#0f1f3d]">Public Transparency</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Citizens can inspect public city maps and track any Complaint ID while personal contact information remains strictly protected.
            </p>
          </div>
        </div>

        <div className="mt-14">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-6 w-6 text-teal-600" />
            <h2 className="text-2xl font-bold text-[#0f1f3d]">Participating Municipal Departments</h2>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Active municipal wings connected directly to the CivicConnect dispatch workflow.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {departments.map((dept) => (
              <div key={dept._id} className="card p-5">
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-[#0f1f3d] px-2.5 py-1 font-mono text-xs font-bold text-white">
                    {dept.code}
                  </span>
                  <span className="text-xs font-medium text-teal-700">Default SLA: {dept.slaHours}h</span>
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900">{dept.name}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{dept.description}</p>
                {dept.contactEmail && (
                  <p className="mt-3 text-xs text-slate-500">Contact: {dept.contactEmail}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
