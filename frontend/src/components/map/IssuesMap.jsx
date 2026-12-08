import L from 'leaflet';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import PriorityBadge from '../common/PriorityBadge';

const CATEGORY_COLORS = {
  'Road Damage & Potholes': '#ef4444',
  'Garbage Accumulation': '#f97316',
  'Water Leakage & Supply': '#3b82f6',
  'Drainage & Sewage': '#0ea5e9',
  'Broken Streetlights': '#eab308',
  'Traffic Signal Malfunction': '#dc2626',
  'Public Property Damage': '#8b5cf6',
  'Illegal Waste Dumping': '#b45309',
  'Park Maintenance': '#10b981',
};

const STATUS_RING = {
  Submitted: '#64748b',
  'Under Review': '#6366f1',
  Assigned: '#2563eb',
  'In Progress': '#d97706',
  Resolved: '#16a34a',
  Rejected: '#e11d48',
  Reopened: '#9333ea',
};

function createPinIcon(category, status) {
  const fill = CATEGORY_COLORS[category] || '#0d9488';
  const ring = STATUS_RING[status] || '#0f1f3d';
  return L.divIcon({
    className: 'custom-civic-marker',
    html: `<div style="width:24px;height:24px;border-radius:9999px;background:${fill};border:3px solid ${ring};box-shadow:0 2px 6px rgba(15,23,42,0.35);"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  });
}

export default function IssuesMap({
  complaints = [],
  height = '460px',
  center = [19.065, 72.855],
  zoom = 12,
  detailBasePath = '/track',
}) {
  const validComplaints = complaints.filter(
    (c) => c.coordinates && typeof c.coordinates.lat === 'number' && typeof c.coordinates.lng === 'number'
  );

  const mapCenter = validComplaints.length
    ? [validComplaints[0].coordinates.lat, validComplaints[0].coordinates.lng]
    : center;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div style={{ height }} className="w-full">
        <MapContainer center={mapCenter} zoom={zoom} className="h-full w-full" scrollWheelZoom={true}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {validComplaints.map((c) => (
            <Marker
              key={c._id || c.complaintId}
              position={[c.coordinates.lat, c.coordinates.lng]}
              icon={createPinIcon(c.category, c.status)}
            >
              <Popup minWidth={230}>
                <div className="space-y-2 p-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#0f1f3d]">{c.complaintId}</span>
                    <StatusBadge status={c.status} />
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900">{c.title}</h4>
                  <p className="text-xs text-slate-600">{c.category}</p>
                  <p className="text-xs text-slate-500">{c.location?.address}</p>
                  <div className="flex items-center justify-between pt-1">
                    <PriorityBadge priority={c.priority} />
                    <Link
                      to={`${detailBasePath}/${detailBasePath === '/track' ? c.complaintId : c._id}`}
                      className="text-xs font-semibold text-teal-700 hover:underline"
                    >
                      View Details →
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
        <span className="font-semibold text-slate-700">Marker Key:</span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-red-500 border-2 border-slate-600" /> Roads
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-orange-500 border-2 border-slate-600" /> Sanitation
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-blue-500 border-2 border-slate-600" /> Water & Drainage
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-yellow-500 border-2 border-slate-600" /> Streetlights
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-emerald-500 border-2 border-emerald-700" /> Ring = Status
        </span>
      </div>
    </div>
  );
}
