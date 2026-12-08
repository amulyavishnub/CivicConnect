import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Sparkles, AlertTriangle, UploadCloud, MapPin, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LocationPickerMap from '../../components/map/LocationPickerMap';
import api from '../../api/axios';

export default function ReportIssuePage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Road Damage & Potholes',
    priority: 'Medium',
    address: '',
    ward: '',
    landmark: '',
  });
  const [coordinates, setCoordinates] = useState({ lat: 19.0607, lng: 72.8362 });
  const [files, setFiles] = useState([]);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [duplicates, setDuplicates] = useState([]);
  const [checkingDup, setCheckingDup] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/categories').then(({ data }) => {
      const list = data.categories || [];
      setCategories(list);
      if (list.length > 0) {
        setForm((prev) => ({ ...prev, category: list[0].name }));
      }
    }).catch(() => {});
  }, []);

  // Check nearby duplicates automatically when category or coordinates change
  useEffect(() => {
    const timer = setTimeout(() => {
      setCheckingDup(true);
      api
        .post('/complaints/check-duplicates', {
          category: form.category,
          lat: coordinates.lat,
          lng: coordinates.lng,
          title: form.title,
          description: form.description,
        })
        .then(({ data }) => setDuplicates(data.similarComplaints || []))
        .catch(() => {})
        .finally(() => setCheckingDup(false));
    }, 500);
    return () => clearTimeout(timer);
  }, [form.category, coordinates.lat, coordinates.lng]);

  const handleSmartCategorize = async () => {
    if (!form.title && !form.description) return;
    try {
      const { data } = await api.post('/complaints/suggest-category', {
        title: form.title,
        description: form.description,
      });
      setAiSuggestion(data.suggestion);
      if (data.suggestion?.category) {
        setForm((prev) => ({
          ...prev,
          category: data.suggestion.category,
          priority: data.suggestion.suggestedPriority || prev.priority,
        }));
      }
    } catch {
      // ignore
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoordinates({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
      },
      () => {}
    );
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []).slice(0, 5);
    setFiles(selected);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = new FormData();
      payload.append('title', form.title);
      payload.append('description', form.description);
      payload.append('category', form.category);
      payload.append('priority', form.priority);
      payload.append('address', form.address);
      payload.append('ward', form.ward);
      payload.append('landmark', form.landmark);
      payload.append('lat', String(coordinates.lat));
      payload.append('lng', String(coordinates.lng));
      files.forEach((f) => payload.append('images', f));

      const { data } = await api.post('/complaints', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      navigate(`/complaints/${data.complaint._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint. Check your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Report a Civic Issue"
      subtitle="Provide accurate details, photographic evidence, and pin the exact map location."
    >
      <div className="mx-auto max-w-4xl">
        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {duplicates.length > 0 && (
          <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div className="flex-1">
                <h3 className="text-sm font-bold text-amber-900">
                  Similar Active Complaints Detected Nearby ({duplicates.length})
                </h3>
                <p className="mt-1 text-xs text-amber-800">
                  To avoid duplicate tickets, please review these open issues within 350m before submitting:
                </p>
                <div className="mt-3 space-y-2">
                  {duplicates.map((d) => (
                    <div
                      key={d._id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-mono font-bold text-[#0f1f3d]">{d.complaintId}</span> —{' '}
                        <span className="font-medium text-slate-800">{d.title}</span>
                        <span className="ml-2 text-slate-500">({d.distanceMeters}m away • {d.status})</span>
                      </div>
                      <Link to={`/track/${d.complaintId}`} className="font-semibold text-teal-700 hover:underline">
                        View Status
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="card space-y-6 p-6 sm:p-8">
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Issue Title *
              </label>
              <input
                type="text"
                required
                minLength={5}
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., Large pothole outside Central Railway Gate"
                className="input-field"
              />
            </div>

            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Detailed Description *
                </label>
                <button
                  type="button"
                  onClick={handleSmartCategorize}
                  className="inline-flex items-center gap-1.5 rounded-md bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 transition hover:bg-teal-100"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Smart Auto-Categorize
                </button>
              </div>
              <textarea
                rows={4}
                required
                minLength={15}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe severity, hazards to commuters/residents, and duration of the problem..."
                className="input-field"
              />
              {aiSuggestion && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-teal-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Suggested <strong>{aiSuggestion.category}</strong> ({Math.round(aiSuggestion.confidence * 100)}% confidence via {aiSuggestion.method})
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="input-field"
                >
                  {categories.map((c) => (
                    <option key={c._id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Urgency / Priority
                </label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
                  className="input-field"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical (Safety Emergency)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="border-t border-slate-200 pt-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#0f1f3d]">Location & Map Coordinates</h3>
              <button
                type="button"
                onClick={handleUseMyLocation}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline"
              >
                <MapPin className="h-3.5 w-3.5" />
                Use My GPS Location
              </button>
            </div>

            <div className="mb-4 grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  placeholder="Street, area, or locality"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Ward / Zone
                </label>
                <input
                  type="text"
                  value={form.ward}
                  onChange={(e) => setForm((p) => ({ ...p, ward: e.target.value }))}
                  placeholder="e.g., Ward H-West"
                  className="input-field"
                />
              </div>
            </div>

            <LocationPickerMap value={coordinates} onChange={setCoordinates} />
            {checkingDup && (
              <p className="mt-1.5 text-xs text-slate-400">Checking nearby active reports...</p>
            )}
          </div>

          {/* Photo Uploads */}
          <div className="border-t border-slate-200 pt-6">
            <label className="mb-2 block text-sm font-bold text-[#0f1f3d]">
              Upload Evidence Photographs (up to 5 JPG/PNG/WEBP images)
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center transition hover:border-teal-500 hover:bg-teal-50/30">
              <UploadCloud className="h-8 w-8 text-teal-600" />
              <span className="mt-2 text-sm font-semibold text-slate-700">
                Click to select issue photographs
              </span>
              <span className="mt-1 text-xs text-slate-500">Max 5 MB per image</span>
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            {files.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {files.map((f, idx) => (
                  <span
                    key={idx}
                    className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {f.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-6">
            <Link to="/citizen/dashboard" className="btn-outline">
              Cancel
            </Link>
            <button type="submit" disabled={submitting} className="btn-primary px-6">
              {submitting ? 'Submitting Report...' : 'Submit Civic Complaint'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
