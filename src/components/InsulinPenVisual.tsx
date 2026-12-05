import { useState } from 'react';
import { AlertTriangle, Check, Edit3, RefreshCw, X } from 'lucide-react';
import {
  formatDateArabic,
  formatMl,
  getEstimatedPenDaysLeft,
  getLocalDateKey,
  getPenExpiryInfo,
} from '../lib/timeUtils';
import type { FamilyConfig, FamilyMember } from '../types';

interface InsulinPenVisualProps {
  config: FamilyConfig;
  activeMember: FamilyMember | null;
  compact?: boolean;
  onCalibrate: (newUnits: number, reservePens?: number) => Promise<void>;
  onOpenNewPen: (member: FamilyMember) => Promise<void>;
}

export function InsulinPenVisual({
  config,
  activeMember,
  compact = false,
  onCalibrate,
  onOpenNewPen,
}: InsulinPenVisualProps) {
  const { insulin } = config;
  const [editing, setEditing] = useState(false);
  const [unitsInput, setUnitsInput] = useState(String(insulin.remainingUnits));
  const [reserveInput, setReserveInput] = useState(String(insulin.reservePens));
  const [confirmNewPen, setConfirmNewPen] = useState(false);
  const [saving, setSaving] = useState(false);

  const ratio = Math.min(1, Math.max(0, insulin.remainingUnits / insulin.penCapacityUnits));
  const pct = Math.round(ratio * 100);
  const expiry = getPenExpiryInfo(insulin.penOpenedAt, insulin.expiryDays);
  const daysLeft = getEstimatedPenDaysLeft(config);
  const isLowStock = insulin.remainingUnits <= insulin.lowStockThresholdUnits;
  const openedDateKey = getLocalDateKey(new Date(insulin.penOpenedAt));

  // Freshness circular arc (r = 18, C = 113.1)
  const expRadius = 18;
  const expCirc = 2 * Math.PI * expRadius;
  const expRatio = Math.min(1, Math.max(0, expiry.daysRemaining / insulin.expiryDays));
  const expDashOffset = expCirc * (1 - expRatio);

  // Pen SVG barrel liquid width (max 156px inside x=58..214)
  const liquidWidth = Math.max(0, Math.round(156 * ratio));

  const handleSaveCalibration = async () => {
    const u = Number(unitsInput);
    const r = Number(reserveInput);
    if (Number.isNaN(u) || u < 0 || u > insulin.penCapacityUnits) return;
    setSaving(true);
    try {
      await onCalibrate(u, Number.isNaN(r) ? undefined : r);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmNewPen = async () => {
    const member = activeMember || config.familyMembers[0];
    if (!member) return;
    setSaving(true);
    try {
      await onOpenNewPen(member);
      setConfirmNewPen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="afia-card rounded-[28px] p-5 sm:p-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 px-2.5 py-1 text-[11px] font-bold text-[#EA580C] dark:bg-orange-500/15 dark:text-[#FB923C]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#EA580C] dark:bg-[#FB923C]" />
            NovoRapid® FlexPen
          </div>
          <h3 className="mt-2 text-base font-extrabold text-[#0A1628] dark:text-slate-100 sm:text-lg">
            رصيد القلم الحالي
          </h3>
        </div>

        <span className="rounded-2xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 dark:bg-slate-800/80 dark:text-slate-300">
          الاحتياطي: {insulin.reservePens} قلم
        </span>
      </div>

      {/* Hero Number + mL */}
      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <span
            className={`tabular-nums text-4xl font-extrabold tracking-tight sm:text-5xl ${
              isLowStock
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-[#0A1628] dark:text-white'
            }`}
          >
            {insulin.remainingUnits}
          </span>
          <span className="text-sm font-bold text-slate-500 dark:text-slate-400">
            وحدة
          </span>
        </div>

        <div className="text-left">
          <span className="tabular-nums text-lg font-extrabold text-[#EA580C] dark:text-[#FB923C]">
            {formatMl(insulin.remainingUnits, insulin.unitsPerMl)} مل
          </span>
          <span className="block text-[11px] font-medium text-slate-400">
            من {formatMl(insulin.penCapacityUnits, insulin.unitsPerMl)} مل ({pct}%)
          </span>
        </div>
      </div>

      {/* Illustrated NovoRapid FlexPen SVG */}
      <div className="my-4 rounded-2xl bg-slate-50/90 px-3 py-3.5 ring-1 ring-slate-200/60 dark:bg-[#090E17] dark:ring-white/[0.05]">
        <svg viewBox="0 0 360 72" className="h-auto w-full" fill="none" aria-label="قلم أنسولين نوفورابيد">
          <defs>
            <linearGradient id="penCapOrange" x1="0" y1="0" x2="0" y2="72" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="50%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#C2410C" />
            </linearGradient>
            <linearGradient id="penInsulinLiquid" x1="0" y1="18" x2="0" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={isLowStock ? '#FB7185' : '#FDBA74'} />
              <stop offset="45%" stopColor={isLowStock ? '#E11D48' : '#F97316'} />
              <stop offset="100%" stopColor={isLowStock ? '#BE123C' : '#EA580C'} />
            </linearGradient>
            <linearGradient id="penBody" x1="0" y1="14" x2="0" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#F8FAFC" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.3" />
            </linearGradient>
          </defs>

          {/* Needle tip connector (left) */}
          <rect x="12" y="29" width="12" height="14" rx="3" fill="#CBD5E1" />
          <rect x="24" y="23" width="30" height="26" rx="5" fill="url(#penCapOrange)" />

          {/* Translucent cartridge barrel */}
          <rect
            x="54"
            y="18"
            width="164"
            height="36"
            rx="6"
            fill="url(#penBody)"
            stroke="#94A3B8"
            strokeOpacity="0.35"
            strokeWidth="1.2"
          />

          {/* Animated insulin fill (anchored from needle side x=58) */}
          {liquidWidth > 0 && (
            <rect
              x="58"
              y="22"
              width={liquidWidth}
              height="28"
              rx="4"
              fill="url(#penInsulinLiquid)"
              style={{ transition: 'width 500ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
          )}

          {/* Rubber plunger stopper */}
          <rect
            x={Math.min(212, 58 + liquidWidth)}
            y="21"
            width="6"
            height="30"
            rx="2"
            fill="#475569"
            style={{ transition: 'x 500ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />

          {/* Glass specular sheen */}
          <rect x="60" y="23" width="152" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.28" />

          {/* Calibration tick marks (100u, 200u, 300u) */}
          <line x1="110" y1="18" x2="110" y2="27" stroke="#64748B" strokeWidth="1.2" strokeOpacity="0.55" />
          <line x1="162" y1="18" x2="162" y2="27" stroke="#64748B" strokeWidth="1.2" strokeOpacity="0.55" />
          <line x1="214" y1="18" x2="214" y2="27" stroke="#64748B" strokeWidth="1.2" strokeOpacity="0.55" />

          {/* Pen grip housing */}
          <rect x="218" y="16" width="108" height="40" rx="8" fill="#1E293B" />
          <rect x="226" y="26" width="38" height="20" rx="4" fill="#0F172A" stroke="#334155" strokeWidth="1" />
          <text
            x="245"
            y="40"
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize="11"
            fontWeight="700"
            fontFamily="Alexandria, sans-serif"
          >
            {insulin.remainingUnits}
          </text>

          {/* NovoRapid orange collar & dial */}
          <rect x="278" y="16" width="14" height="40" fill="url(#penCapOrange)" />
          <rect x="326" y="21" width="22" height="30" rx="6" fill="url(#penCapOrange)" />
          <line x1="333" y1="25" x2="333" y2="47" stroke="#FFF7ED" strokeOpacity="0.4" strokeWidth="1.5" />
          <line x1="339" y1="25" x2="339" y2="47" stroke="#FFF7ED" strokeOpacity="0.4" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Metrics Row: Days Left + 28-Day Expiry Arc */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-slate-50/80 p-3 dark:bg-white/[0.03]">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            يكفي تقريباً
          </span>
          <p className="mt-1 text-base font-extrabold text-[#0A1628] dark:text-slate-100">
            ~{daysLeft} يوم
          </p>
          <span className="text-[11px] text-slate-400">بالجرعة اليومية</span>
        </div>

        <div className="flex items-center gap-2.5 rounded-2xl bg-slate-50/80 p-3 dark:bg-white/[0.03]">
          <svg viewBox="0 0 44 44" className="h-11 w-11 shrink-0 -rotate-90">
            <circle
              cx="22"
              cy="22"
              r={expRadius}
              stroke="currentColor"
              className="text-slate-200 dark:text-slate-800"
              strokeWidth="4"
              fill="none"
            />
            <circle
              cx="22"
              cy="22"
              r={expRadius}
              stroke={expiry.isExpired || expiry.isExpiringSoon ? '#E11D48' : '#0B6E63'}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={expCirc}
              strokeDashoffset={expDashOffset}
              fill="none"
            />
          </svg>
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              صلاحية القلم
            </span>
            <strong
              className={`block truncate text-sm font-extrabold ${
                expiry.isExpired || expiry.isExpiringSoon
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-[#0A1628] dark:text-slate-100'
              }`}
            >
              {expiry.isExpired ? 'منتهي!' : `${expiry.daysRemaining} يوم`}
            </strong>
            {!compact && (
              <span className="block truncate text-[10px] text-slate-400">
                فُتح {formatDateArabic(openedDateKey)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Alert Banner if low or expired */}
      {(isLowStock || expiry.isExpired || expiry.isExpiringSoon) && (
        <div className="mt-3 flex items-start gap-2 rounded-2xl bg-rose-500/10 p-3 text-xs font-semibold text-rose-700 dark:text-rose-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {expiry.isExpired
              ? 'القلم المفتوح عدى 28 يوم — يُنصح بفتح قلم جديد.'
              : isLowStock
                ? `القلم قرب يخلص (متبقي ${insulin.remainingUnits} وحدة). الاحتياطي: ${insulin.reservePens} قلم.`
                : `فاضل ${expiry.daysRemaining} أيام على انتهاء صلاحية القلم المفتوح.`}
          </span>
        </div>
      )}

      {/* Actions / Inline Editors */}
      {editing ? (
        <div className="mt-4 space-y-3 rounded-2xl bg-slate-50 p-3.5 ring-1 ring-slate-200 dark:bg-white/[0.04] dark:ring-white/10">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-500">
                المتبقي الفعلي (وحدة)
              </label>
              <input
                type="number"
                min={0}
                max={insulin.penCapacityUnits}
                value={unitsInput}
                onChange={(e) => setUnitsInput(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#0B6E63] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-500">
                أقلام احتياطي
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={reserveInput}
                onChange={(e) => setReserveInput(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#0B6E63] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveCalibration}
              className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#0B6E63] py-2 text-xs font-bold text-white hover:bg-[#08554C]"
            >
              <Check className="h-3.5 w-3.5" />
              حفظ
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-xl px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : confirmNewPen ? (
        <div className="mt-4 rounded-2xl bg-orange-500/10 p-3.5 ring-1 ring-orange-500/25">
          <p className="text-xs font-bold text-orange-900 dark:text-orange-200">
            فتح قلم جديد (300 وحدة / 3 مل) وبدء عدّاد الـ 28 يوم من النهاردة؟
          </p>
          <div className="mt-2.5 flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={handleConfirmNewPen}
              className="flex-1 rounded-xl bg-[#EA580C] py-2 text-xs font-bold text-white hover:bg-orange-700"
            >
              تأكيد قلم جديد
            </button>
            <button
              type="button"
              onClick={() => setConfirmNewPen(false)}
              className="rounded-xl px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300"
            >
              إلغاء
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => {
              setUnitsInput(String(insulin.remainingUnits));
              setReserveInput(String(insulin.reservePens));
              setEditing(true);
            }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-slate-100 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-200/80 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/10"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>ضبط الرصيد</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmNewPen(true)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-orange-500/12 py-2.5 text-xs font-bold text-[#EA580C] transition hover:bg-orange-500/20 dark:text-[#FB923C]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>فتح قلم جديد</span>
          </button>
        </div>
      )}
    </section>
  );
}
