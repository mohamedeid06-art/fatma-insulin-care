import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Droplets,
  Plus,
  ShieldAlert,
  Syringe,
} from 'lucide-react';
import { SITE_LABEL_MAP } from '../lib/defaults';
import {
  formatMl,
  formatRelativeMinutes,
  formatTimeArabic,
  formatTimeSince,
  getEstimatedPenDaysLeft,
  getPenExpiryInfo,
} from '../lib/timeUtils';
import type { DoseLog, EvaluatedSlot, FamilyConfig, InsulinSlot } from '../types';

interface InsulinHeroCardProps {
  config: FamilyConfig;
  evaluatedSlots: EvaluatedSlot[];
  lastInsulinLog?: DoseLog;
  onLogSlot: (slot: InsulinSlot) => void;
  onLogExtraDose: () => void;
  onQuickGlucose: () => void;
}

export function InsulinHeroCard({
  config,
  evaluatedSlots,
  lastInsulinLog,
  onLogSlot,
  onLogExtraDose,
  onQuickGlucose,
}: InsulinHeroCardProps) {
  const { insulin } = config;
  const pct = Math.min(
    100,
    Math.max(0, Math.round((insulin.remainingUnits / insulin.penCapacityUnits) * 100))
  );
  const mlStr = formatMl(insulin.remainingUnits, insulin.unitsPerMl);
  const daysLeft = getEstimatedPenDaysLeft(config);
  const expiry = getPenExpiryInfo(insulin.penOpenedAt, insulin.expiryDays);
  const isLowStock = insulin.remainingUnits <= insulin.lowStockThresholdUnits;

  const takenCount = evaluatedSlots.filter((s) => s.state === 'taken').length;
  const hasOverdue = evaluatedSlots.some((s) => s.state === 'overdue');

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-[#131E29]">
      {/* Top NovoRapid Banner */}
      <div
        className={`relative px-5 py-4 text-white ${
          hasOverdue
            ? 'bg-gradient-to-l from-rose-600 via-rose-600 to-orange-600'
            : takenCount === evaluatedSlots.length && evaluatedSlots.length > 0
              ? 'bg-gradient-to-l from-emerald-600 via-teal-700 to-teal-800'
              : 'bg-gradient-to-l from-[#0F9187] via-[#0D7C73] to-[#095E57]'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-xs font-bold backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-orange-300" />
                {insulin.name}
              </span>
              <span className="rounded-full bg-black/15 px-2.5 py-1 text-xs font-medium">
                {takenCount} من {evaluatedSlots.length} اليوم
              </span>
            </div>

            <h2 className="mt-2.5 text-xl font-bold leading-snug sm:text-2xl">
              {hasOverdue
                ? 'تنبيه: توجد جرعة أنسولين متأخرة!'
                : takenCount === evaluatedSlots.length && evaluatedSlots.length > 0
                  ? 'الحمد لله — جرعات الأنسولين اليوم مكتملة'
                  : 'حالة جرعات الأنسولين اليوم'}
            </h2>

            {lastInsulinLog ? (
              <p className="mt-1 text-xs text-white/90 sm:text-sm">
                آخر جرعة مسجلة: <strong className="font-bold">{lastInsulinLog.amount} وحدة</strong>{' '}
                ({lastInsulinLog.slotLabel || 'جرعة'}) •{' '}
                {formatTimeSince(lastInsulinLog.takenAt)} بواسطة{' '}
                <strong className="font-bold">{lastInsulinLog.givenByName}</strong>
              </p>
            ) : (
              <p className="mt-1 text-xs text-white/90 sm:text-sm">
                لم يتم تسجيل جرعات أنسولين اليوم بعد
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onQuickGlucose}
            className="flex shrink-0 flex-col items-center gap-1 rounded-2xl bg-white/15 px-3 py-2 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/25 active:scale-95"
          >
            <Droplets className="h-5 w-5 text-rose-200" />
            <span>قياس سكر</span>
          </button>
        </div>
      </div>

      {/* Slots Grid (Breakfast & Lunch) */}
      <div className="space-y-3 p-4 sm:p-5">
        {evaluatedSlots.map(({ slot, state, log, minutesDelta }) => {
          const isTaken = state === 'taken' && log;
          const isOverdue = state === 'overdue';
          const isDueNow = state === 'due_now';

          return (
            <div
              key={slot.id}
              className={`rounded-2xl border p-4 transition ${
                isTaken
                  ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/25'
                  : isOverdue
                    ? 'border-rose-300 bg-rose-50/80 dark:border-rose-900/70 dark:bg-rose-950/30'
                    : isDueNow
                      ? 'border-amber-300 bg-amber-50/80 dark:border-amber-800/70 dark:bg-amber-950/25'
                      : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      {slot.label}
                    </span>
                    <span className="tabular-nums rounded-lg bg-white px-2.5 py-0.5 text-sm font-bold text-orange-600 shadow-xs ring-1 ring-orange-200 dark:bg-slate-800 dark:text-orange-400 dark:ring-orange-900/60">
                      {slot.units} وحدة
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <Clock className="h-3.5 w-3.5" />
                      {formatTimeArabic(slot.time)}
                    </span>
                  </div>

                  {isTaken ? (
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-emerald-800 dark:text-emerald-300">
                      <span className="inline-flex items-center gap-1.5 font-bold">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        اتاخدت الساعة {formatTimeArabic(log.takenAt)}
                      </span>
                      <span>• بواسطة: <strong>{log.givenByName}</strong></span>
                      {log.amount !== slot.units && (
                        <span>• ({log.amount} وحدة)</span>
                      )}
                      {log.injectionSite && (
                        <span className="text-xs opacity-85">
                          • المكان: {SITE_LABEL_MAP[log.injectionSite] || log.injectionSite}
                        </span>
                      )}
                      {log.bloodGlucose && (
                        <span className="rounded-md bg-emerald-600/15 px-1.5 py-0.5 text-xs font-bold">
                          السكر: {log.bloodGlucose}
                        </span>
                      )}
                    </div>
                  ) : isOverdue ? (
                    <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-rose-700 dark:text-rose-300">
                      <ShieldAlert className="h-4 w-4 shrink-0 animate-pulse" />
                      متأخرة عن ميعادها بـ {formatRelativeMinutes(minutesDelta)}
                    </p>
                  ) : isDueNow ? (
                    <p className="mt-2 text-sm font-semibold text-amber-800 dark:text-amber-300">
                      {minutesDelta <= 0
                        ? 'ميعاد الجرعة الآن'
                        : `فاضل ${formatRelativeMinutes(minutesDelta)} على الميعاد`}
                    </p>
                  ) : (
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      متبقي {formatRelativeMinutes(minutesDelta)}
                    </p>
                  )}
                </div>

                {isTaken ? (
                  <button
                    type="button"
                    onClick={() => onLogSlot(slot)}
                    className="rounded-xl border border-emerald-300/80 bg-white/80 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-white dark:border-emerald-800 dark:bg-slate-900/60 dark:text-emerald-300"
                  >
                    مسجلة ✓
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onLogSlot(slot)}
                    className={`flex min-h-[48px] items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold text-white shadow-sm transition active:scale-95 ${
                      isOverdue
                        ? 'bg-rose-600 hover:bg-rose-700'
                        : 'bg-[#0D7C73] hover:bg-[#095E57] dark:bg-[#14B8A6] dark:text-slate-950 dark:hover:bg-[#2DD4BF]'
                    }`}
                  >
                    <Syringe className="h-4 w-4" />
                    <span>سجّل إنها خدت الجرعة</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {/* Pen Gauge Strip inside Hero Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                المتبقي في قلم النوفورابيد:
              </span>
              <span
                className={`tabular-nums font-bold ${
                  isLowStock
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-[#0D7C73] dark:text-[#2DD4BF]'
                }`}
              >
                {insulin.remainingUnits} وحدة ({mlStr} مل)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>يكفي ~{daysLeft} يوم</span>
              <span>•</span>
              <span
                className={
                  expiry.isExpired || expiry.isExpiringSoon
                    ? 'font-bold text-rose-600 dark:text-rose-400'
                    : ''
                }
              >
                {expiry.isExpired
                  ? 'انتهت صلاحية الـ 28 يوم!'
                  : `صالح لـ ${expiry.daysRemaining} يوم`}
              </span>
            </div>
          </div>

          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isLowStock
                  ? 'bg-rose-500'
                  : 'bg-gradient-to-l from-orange-500 to-amber-400'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>

          {(isLowStock || expiry.isExpired || expiry.isExpiringSoon) && (
            <div className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                {expiry.isExpired
                  ? 'القلم المفتوح عدى 28 يوم برة التلاجة — يُنصح بفتح قلم جديد.'
                  : isLowStock
                    ? `القلم قرب يخلص (أقل من ${insulin.lowStockThresholdUnits} وحدة) — تأكد من وجود قلم احتياطي (المتاح: ${insulin.reservePens}).`
                    : `باقي ${expiry.daysRemaining} أيام على انتهاء صلاحية القلم المفتوح (قاعدة 28 يوم).`}
              </span>
            </div>
          )}

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5 dark:border-slate-800">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              جرعة تصحيحية أو وجبة إضافية؟
            </span>
            <button
              type="button"
              onClick={onLogExtraDose}
              className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700"
            >
              <Plus className="h-3.5 w-3.5" />
              تسجيل جرعة إضافية
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
