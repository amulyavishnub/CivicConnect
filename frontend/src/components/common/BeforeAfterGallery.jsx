import { getImageUrl } from '../../api/axios';
import { Camera, CheckCircle2 } from 'lucide-react';

export default function BeforeAfterGallery({ beforeImages = [], afterImages = [] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Camera className="h-4 w-4 text-amber-600" />
          <span>Before (Citizen Evidence)</span>
        </div>
        {beforeImages.length === 0 ? (
          <div className="flex h-44 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white text-xs text-slate-400">
            No initial photographs uploaded
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {beforeImages.map((img, i) => (
              <a
                key={i}
                href={getImageUrl(img)}
                target="_blank"
                rel="noreferrer"
                className="group overflow-hidden rounded-lg border border-slate-200 bg-white"
              >
                <img
                  src={getImageUrl(img)}
                  alt={`Before evidence ${i + 1}`}
                  className="h-44 w-full object-cover transition group-hover:scale-105"
                />
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-900">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>After (Resolution Verification)</span>
        </div>
        {afterImages.length === 0 ? (
          <div className="flex h-44 items-center justify-center rounded-lg border border-dashed border-emerald-300 bg-white text-xs text-slate-400">
            Pending resolution photographs
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {afterImages.map((img, i) => (
              <a
                key={i}
                href={getImageUrl(img)}
                target="_blank"
                rel="noreferrer"
                className="group overflow-hidden rounded-lg border border-emerald-200 bg-white"
              >
                <img
                  src={getImageUrl(img)}
                  alt={`After evidence ${i + 1}`}
                  className="h-44 w-full object-cover transition group-hover:scale-105"
                />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
