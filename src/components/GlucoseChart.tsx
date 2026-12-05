import { Droplets, Plus } from 'lucide-react';
import { formatTimeArabic } from '../lib/timeUtils';
import type { DoseLog } from '../types';

interface GlucoseChartProps {
  logs: DoseLog[];
  onQuickGlucose?: () => void;
}

export function GlucoseChart({ logs, onQuickGlucose }: GlucoseChartProps) {
  const points = logs
    .filter((l) => l.type === 'glucose' || (typeof l.bloodGlucose === 'number' && l.bloodGlucose >= 20))
    .slice(0, 12)
    .reverse()
    .map((l) => ({
      value: l.type === 'glucose' ? l.amount : (l.bloodGlucose as number),
      takenAt: l.takenAt,
    }));

  const latest = points[points.length - 1];

  return (
    <section className="afia-card rounded-[28px] p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <Droplets className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-[#0A1628] dark:text-slate-100">
              مؤشر قياسات السكر
            </h3>
            <p className="text-[11px] text-slate-400">النطاق المستهدف: 70 – 180 mg/dL</p>
          </div>
        </div>

        {onQuickGlucose && (
          <button
            type="button"
            onClick={onQuickGlucose}
            className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-400"
          >
            <Plus className="h-3.5 w-3.5" />
            قياس
          </button>
        )}
      </div>

      {points.length === 0 ? (
        <div className="mt-4 rounded-2xl bg-slate-50/80 p-5 text-center dark:bg-white/[0.03]">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            لم تُسجل قراءات سكر بعد — أضف أي قياس ليظهر الرسم البياني تلقائياً
          </p>
        </div>
      ) : (
        <div className="mt-4">
          <div className="mb-2 flex items-baseline justify-between">
            <div>
              <span className="tabular-nums text-2xl font-extrabold text-[#0A1628] dark:text-white">
                {latest.value}
              </span>
              <span className="mr-1 text-xs font-semibold text-slate-400">mg/dL</span>
            </div>
            <span className="text-[11px] text-slate-400">
              آخر قياس {formatTimeArabic(latest.takenAt)}
            </span>
          </div>

          <GlucoseSvg points={points} />
        </div>
      )}
    </section>
  );
}

function GlucoseSvg({ points }: { points: { value: number; takenAt: string }[] }) {
  const w = 320;
  const h = 110;
  const padX = 14;
  const padY = 14;

  const minVal = Math.min(60, ...points.map((p) => p.value - 15));
  const maxVal = Math.max(220, ...points.map((p) => p.value + 15));
  const range = Math.max(1, maxVal - minVal);

  const toY = (v: number) => h - padY - ((v - minVal) / range) * (h - padY * 2);
  const toX = (i: number) =>
    points.length === 1
      ? w / 2
      : padX + (i / (points.length - 1)) * (w - padX * 2);

  const coords = points.map((p, i) => ({ x: toX(i), y: toY(p.value), v: p.value }));

  const linePath = coords
    .map((c, i) => {
      if (i === 0) return `M ${c.x} ${c.y}`;
      const prev = coords[i - 1];
      const cx = (prev.x + c.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${c.y}, ${c.x} ${c.y}`;
    })
    .join(' ');

  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x} ${h - 4} L ${coords[0].x} ${h - 4} Z`
      : '';

  const targetTop = toY(180);
  const targetBottom = toY(70);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-28 w-full overflow-visible">
      <defs>
        <linearGradient id="gluArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0B6E63" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0B6E63" stopOpacity="0.0" />
        </linearGradient>
      </defs>

      {/* Safe Target Band 70..180 */}
      <rect
        x={padX}
        y={Math.min(targetTop, targetBottom)}
        width={w - padX * 2}
        height={Math.max(4, Math.abs(targetBottom - targetTop))}
        rx="6"
        fill="#10B981"
        fillOpacity="0.08"
      />

      {areaPath && <path d={areaPath} fill="url(#gluArea)" />}
      {coords.length > 1 && (
        <path
          d={linePath}
          fill="none"
          stroke="#0B6E63"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}

      {coords.map((c, i) => {
        const outOfRange = c.v < 70 || c.v > 180;
        return (
          <g key={i}>
            <circle
              cx={c.x}
              cy={c.y}
              r={i === coords.length - 1 ? 5 : 3.5}
              fill={outOfRange ? '#E11D48' : '#0B6E63'}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            {(coords.length <= 7 || i === coords.length - 1) && (
              <text
                x={c.x}
                y={c.y - 9}
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                className="fill-slate-500 dark:fill-slate-400"
              >
                {c.v}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
