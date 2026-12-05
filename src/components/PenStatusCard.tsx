import { useState } from 'react';
import { AlertTriangle, Calendar, Edit3, RefreshCw, Syringe } from 'lucide-react';
import {
  formatDateArabic,
  formatMl,
  getEstimatedPenDaysLeft,
  getLocalDateKey,
  getPenExpiryInfo,
} from '../lib/timeUtils';
import type { FamilyConfig, FamilyMember } from '../types';

interface PenStatusCardProps {
  config: FamilyConfig;
  activeMember: FamilyMember | null;
  onCalibrate: (newUnits: number, reservePens?: number) => Promise<void>;
  onOpenNewPen: (member: FamilyMember) => Promise<void>;
}

export function PenStatusCard({
  config,
  activeMember,
  onCalibrate,
  onOpenNewPen,
}: PenStatusCardProps) {
  const { insulin } = config;
  const [editing, setEditing] = useState(false);
  const [unitsInput, setUnitsInput] = useState(String(insulin.remainingUnits));
  const [reserveInput, setReserveInput] = useState(String(insulin.reservePens));
  const [confirmNewPen, setConfirmNewPen] = useState(false);
  const [saving, setSaving] = useState(false);

  const pct = Math.min(
    100,
    Math.max(0, Math.round((insulin.remainingUnits / insulin.penCapacityUnits) * 100))
  );
  const expiry = getPenExpiryInfo(insulin.penOpenedAt, insulin.expiryDays);
  const daysLeft = getEstimatedPenDaysLeft(config);
  const openedDateKey = getLocalDateKey(new Date(insulin.penOpenedAt));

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
    <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131E29]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-600 dark:text-orange-400">
            <Syringe className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {insulin.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {insulin.penType} • السعة {insulin.penCapacityUnits} وحدة ({formatMl(insulin.penCapacityUnits, insulin.unitsPerMl)} مل)
            </p>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          الاحتياطي: {insulin.reservePens} قلم
        </span>
      </div>

      {/* Pen Units & mL Visual Bar */}
      <div className="mt-5 rounded-2xl bg-slate-50 p-4 dark:bg-slate-900/60">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <span className="tabular-nums text-3xl font-bold text-slate-900 dark:text-slate-100">
              {insulin.remainingUnits}
            </span>
            <span className="mr-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
              وحدة متبقية
            </span>
          </div>
          <div className="text-left">
            <span className="tabular-nums text-lg font-bold text-orange-600 dark:text-orange-400">
              {formatMl(insulin.remainingUnits, insulin.unitsPerMl)} مل
            </span>
            <span className="block text-[11px] text-slate-500 dark:text-slate-400">
              من أصل {formatMl(insulin.penCapacityUnits, insulin.unitsPerMl)} مل ({pct}%)
            </span>
          </div>
        </div>

        <div className="mt-3 h-4 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              insulin.remainingUnits <= insulin.lowStockThresholdUnits
                ? 'bg-rose-500'
                : 'bg-gradient-to-l from-orange-500 to-amber-400'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-200/70 dark:bg-slate-800/70 dark:ring-slate-700/60">
            <span className="block text-slate-500 dark:text-slate-400">يكفي تقريباً</span>
            <strong className="mt-0.5 block text-sm font-bold text-slate-800 dark:text-slate-100">
              ~{daysLeft} يوم بالجرعة الحالية
            </strong>
          </div>
          <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-200/70 dark:bg-slate-800/70 dark:ring-slate-700/60">
            <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Calendar className="h-3.5 w-3.5" />
              صلاحية القلم (28 يوم)
            </span>
            <strong
              className={`mt-0.5 block text-sm font-bold ${
                expiry.isExpired || expiry.isExpiringSoon
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-800 dark:text-slate-100'
              }`}
            >
              {expiry.isExpired
                ? 'انتهت الصلاحية!'
                : `باقي ${expiry.daysRemaining} يوم (فُتح ${formatDateArabic(openedDateKey)})`}
            </strong>
          </div>
        </div>
      </div>

      {/* Calibrate / Open New Pen */}
      {editing ? (
        <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                المتبقي الفعلي في القلم (وحدة)
              </label>
              <input
                type="number"
                min={0}
                max={insulin.penCapacityUnits}
                value={unitsInput}
                onChange={(e) => setUnitsInput(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base font-bold text-slate-900 focus:border-[#0D7C73] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <span className="mt-1 block text-[11px] text-slate-500">
                يساوي {formatMl(Number(unitsInput) || 0, insulin.unitsPerMl)} مل
              </span>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                عدد الأقلام الاحتياطية في التلاجة
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={reserveInput}
                onChange={(e) => setReserveInput(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base font-bold text-slate-900 focus:border-[#0D7C73] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveCalibration}
              className="flex-1 rounded-xl bg-[#0D7C73] py-2.5 text-sm font-bold text-white hover:bg-[#095E57] disabled:opacity-50"
            >
              حفظ التعديل
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
            >
              إلغاء
            </button>
          </div>
        </div>
      ) : confirmNewPen ? (
        <div className="mt-4 rounded-2xl border border-orange-300 bg-orange-50 p-4 dark:border-orange-800 dark:bg-orange-950/30">
          <p className="flex items-center gap-2 text-sm font-bold text-orange-900 dark:text-orange-200">
            <AlertTriangle className="h-4 w-4 text-orange-600" />
            تأكيد فتح قلم نوفورابيد جديد؟
          </p>
          <p className="mt-1 text-xs text-orange-800/80 dark:text-orange-300/80">
            هيتم ضبط المتبقي على {insulin.penCapacityUnits} وحدة ({formatMl(insulin.penCapacityUnits, insulin.unitsPerMl)} مل) وبدء عدّاد الـ 28 يوم من النهاردة وخصم قلم من الاحتياطي.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={handleConfirmNewPen}
              className="flex-1 rounded-xl bg-orange-600 py-2.5 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-50"
            >
              نعم، افتح قلم جديد
            </button>
            <button
              type="button"
              onClick={() => setConfirmNewPen(false)}
              className="rounded-xl border border-orange-300 px-4 py-2.5 text-sm font-semibold text-orange-900 dark:border-orange-800 dark:text-orange-200"
            >
              إلغاء
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setUnitsInput(String(insulin.remainingUnits));
              setReserveInput(String(insulin.reservePens));
              setEditing(true);
            }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
          >
            <Edit3 className="h-4 w-4" />
            <span>تعديل المتبقي الفعلي</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmNewPen(true)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-orange-500/15 px-3 py-3 text-xs font-bold text-orange-700 transition hover:bg-orange-500/25 dark:text-orange-300"
          >
            <RefreshCw className="h-4 w-4" />
            <span>فتح قلم جديد (300 وحدة)</span>
          </button>
        </div>
      )}
    </div>
  );
}
