import L from 'leaflet';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';

const pickerIcon = L.divIcon({
  className: 'location-picker-pin',
  html: `<div style="width:26px;height:26px;border-radius:9999px;background:#0d9488;border:4px solid #0f1f3d;box-shadow:0 3px 8px rgba(0,0,0,0.35);"></div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 13],
});

function ClickHandler({ onChange }) {
  useMapEvents({
    click(e) {
      onChange({
        lat: Number(e.latlng.lat.toFixed(6)),
        lng: Number(e.latlng.lng.toFixed(6)),
      });
    },
  });
  return null;
}

export default function LocationPickerMap({ value, onChange, height = '290px' }) {
  const position = value?.lat && value?.lng ? [value.lat, value.lng] : [19.0607, 72.8362];

  return (
    <div className="overflow-hidden rounded-xl border border-slate-300">
      <div style={{ height }} className="w-full">
        <MapContainer center={position} zoom={13} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onChange={onChange} />
          {value?.lat && value?.lng && <Marker position={[value.lat, value.lng]} icon={pickerIcon} />}
        </MapContainer>
      </div>
      <div className="flex items-center justify-between bg-slate-50 px-3 py-2 text-xs text-slate-600">
        <span>Click anywhere on the map to pin the exact issue location.</span>
        <span className="font-mono font-semibold text-slate-800">
          {position[0]}, {position[1]}
        </span>
      </div>
    </div>
  );
}
