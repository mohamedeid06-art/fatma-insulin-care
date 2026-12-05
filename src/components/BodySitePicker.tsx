import { SITE_LABEL_MAP } from '../lib/defaults';
import type { InjectionSiteId } from '../types';

interface BodySitePickerProps {
  value: InjectionSiteId | undefined;
  lastUsedSite: InjectionSiteId | undefined;
  onChange: (site: InjectionSiteId) => void;
}

const HOTSPOTS: {
  id: InjectionSiteId;
  cx: number;
  cy: number;
  label: string;
}[] = [
  { id: 'arm_right', cx: 66, cy: 96, label: 'الذراع يمين' },
  { id: 'arm_left', cx: 174, cy: 96, label: 'الذراع شمال' },
  { id: 'abdomen_right', cx: 103, cy: 122, label: 'البطن يمين' },
  { id: 'abdomen_left', cx: 137, cy: 122, label: 'البطن شمال' },
  { id: 'thigh_right', cx: 98, cy: 176, label: 'الفخذ يمين' },
  { id: 'thigh_left', cx: 142, cy: 176, label: 'الفخذ شمال' },
];

export function BodySitePicker({ value, lastUsedSite, onChange }: BodySitePickerProps) {
  return (
    <div className="rounded-2xl bg-slate-50/90 p-3.5 ring-1 ring-slate-200/70 dark:bg-white/[0.03] dark:ring-white/[0.07]">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-bold text-slate-700 dark:text-slate-200">
          مكان الحقنة (تدوير الأماكن)
        </span>
        {lastUsedSite && (
          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
            آخر مرة: {SITE_LABEL_MAP[lastUsedSite]}
          </span>
        )}
      </div>

      <div className="grid grid-cols-12 items-center gap-3">
        {/* Clean Minimal Anatomical Silhouette SVG */}
        <div className="col-span-5 flex justify-center">
          <svg viewBox="0 0 240 230" className="h-36 w-auto" fill="none">
            {/* Minimalist human upper-to-thigh silhouette */}
            <circle cx="120" cy="30" r="18" className="fill-slate-200 dark:fill-slate-800" />
            <path
              d="M84 58C84 52 96 48 120 48C144 48 156 52 156 58L182 108C184 114 178 120 171 118L155 86L152 146L156 212C156 218 148 222 141 222H134L124 156H116L106 222H99C92 222 84 218 84 212L88 146L85 86L69 118C62 120 56 114 58 108L84 58Z"
              className="fill-slate-200/90 dark:fill-slate-800/90"
            />
            {/* Interactive hotspots */}
            {HOTSPOTS.map((spot) => {
              const selected = value === spot.id;
              const wasLast = lastUsedSite === spot.id;
              return (
                <g
                  key={spot.id}
                  onClick={() => onChange(spot.id)}
                  className="cursor-pointer"
                >
                  {selected && (
                    <circle
                      cx={spot.cx}
                      cy={spot.cy}
                      r="16"
                      fill="#0B6E63"
                      fillOpacity="0.2"
                    />
                  )}
                  <circle
                    cx={spot.cx}
                    cy={spot.cy}
                    r={selected ? 10 : 8}
                    fill={
                      selected
                        ? '#0B6E63'
                        : wasLast
                          ? '#F59E0B'
                          : '#FFFFFF'
                    }
                    stroke={selected ? '#FFFFFF' : wasLast ? '#B45309' : '#64748B'}
                    strokeWidth="2.5"
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Fast Tap Chips */}
        <div className="col-span-7 grid grid-cols-1 gap-1.5">
          {HOTSPOTS.map((spot) => {
            const selected = value === spot.id;
            const wasLast = lastUsedSite === spot.id;
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => onChange(spot.id)}
                className={`flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                  selected
                    ? 'bg-[#0B6E63] text-white shadow-xs dark:bg-[#14B8A6] dark:text-slate-950'
                    : 'bg-white text-slate-700 ring-1 ring-slate-200/80 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:ring-white/10'
                }`}
              >
                <span>{spot.label}</span>
                {wasLast && !selected && (
                  <span className="text-[10px] text-amber-600 dark:text-amber-400">آخر مرة</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
