import {
  CheckCircle2,
  Clock,
  Droplets,
  Plus,
  ShieldAlert,
  Sparkles,
  Syringe,
} from 'lucide-react';
import { MemberAvatar } from './MemberAvatar';
import { SITE_LABEL_MAP } from '../lib/defaults';
import {
  formatRelativeMinutes,
  formatTimeArabic,
  formatTimeSince,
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

function getArabicGreeting(date: Date = new Date()): string {
  const h = date.getHours();
  if (h < 12) return 'صباح الخير والعافية';
  if (h < 17) return 'طاب يومكم بالصحة';
  return 'مساء الخير والعافية';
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
  const takenSlots = evaluatedSlots.filter((s) => s.state === 'taken');
  const totalSlots = evaluatedSlots.length;
  const allDone = totalSlots > 0 && takenSlots.length === totalSlots;
  const hasOverdue = evaluatedSlots.some((s) => s.state === 'overdue');

  const scheduledUnits = evaluatedSlots.reduce((acc, s) => acc + s.slot.units, 0);
  const takenUnits = takenSlots.reduce((acc, s) => acc + (s.log?.amount ?? s.slot.units), 0);

  // SVG Ring metrics (r = 34, C = 213.6)
  const r = 34;
  const circ = 2 * Math.PI * r;
  const progress = totalSlots > 0 ? takenSlots.length / totalSlots : 0;
  const dashOffset = circ * (1 - progress);

  return (
    <section className="afia-card animate-fade-up rounded-[30px] p-5 sm:p-7">
      {/* Top Editorial Greeting + Adherence Ring */}
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B6E63]/10 px-3 py-1 text-[11px] font-bold text-[#0B6E63] dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]">
              <Sparkles className="h-3 w-3" />
              {getArabicGreeting()}
            </span>
            <span className="rounded-full bg-orange-500/10 px-2.5 py-1 text-[11px] font-bold text-[#EA580C] dark:text-[#FB923C]">
              {insulin.name}
            </span>
          </div>

          <h1 className="mt-3 text-xl font-extrabold leading-snug text-[#0A1628] dark:text-white sm:text-2xl">
            {hasOverdue
              ? 'يوجد ميعاد أنسولين متأخر'
              : allDone
                ? `جرعات ${config.patientName.split(' ')[0]} اليوم مكتملة`
                : `متابعة جرعات ${config.patientName.split(' ')[0]} اليوم`}
          </h1>

          {lastInsulinLog ? (
            <p className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
              آخر جرعة: <strong className="text-[#0A1628] dark:text-slate-200">{lastInsulinLog.amount} وحدة</strong> ({lastInsulinLog.slotLabel}) • {formatTimeSince(lastInsulinLog.takenAt)} بواسطة{' '}
              <strong className="text-[#0B6E63] dark:text-[#2DD4BF]">{lastInsulinLog.givenByName}</strong>
            </p>
          ) : (
            <p className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              ابدأ بتسجيل أول جرعة عند أخذها ليظهر التحديث عند الجميع فوراً
            </p>
          )}
        </div>

        {/* Circular Progress Ring */}
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center sm:h-22 sm:w-22">
          <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
            <circle
              cx="40"
              cy="40"
              r={r}
              stroke="currentColor"
              className="text-slate-100 dark:text-white/[0.07]"
              strokeWidth="7"
              fill="none"
            />
            <circle
              cx="40"
              cy="40"
              r={r}
              stroke={hasOverdue ? '#E11D48' : allDone ? '#10B981' : '#0B6E63'}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
              fill="none"
              style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="tabular-nums text-base font-extrabold text-[#0A1628] dark:text-white">
              {takenSlots.length}/{totalSlots}
            </span>
            <span className="tabular-nums text-[10px] font-bold text-slate-400">
              {takenUnits}/{scheduledUnits} و
            </span>
          </div>
        </div>
      </div>

      {/* Side-by-Side NovoRapid Dose Tiles */}
      <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {evaluatedSlots.map(({ slot, state, log, minutesDelta }) => {
          const isTaken = state === 'taken' && log;
          const isOverdue = state === 'overdue';
          const isDueNow = state === 'due_now';

          return (
            <div
              key={slot.id}
              className={`relative flex flex-col justify-between rounded-[24px] p-4 transition-all sm:p-5 ${
                isTaken
                  ? 'bg-emerald-500/[0.08] ring-1 ring-emerald-500/25 dark:bg-emerald-500/[0.08] dark:ring-emerald-400/20'
                  : isOverdue
                    ? 'bg-rose-500/[0.08] ring-1 ring-rose-500/35 dark:bg-rose-500/[0.1] dark:ring-rose-400/30'
                    : isDueNow
                      ? 'bg-amber-500/[0.08] ring-1 ring-amber-500/30 dark:bg-amber-500/[0.09] dark:ring-amber-400/25'
                      : 'bg-slate-50/90 ring-1 ring-slate-200/70 dark:bg-white/[0.03] dark:ring-white/[0.07]'
              }`}
            >
              {/* Tile Top Row */}
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                      <Clock className="ml-1 inline h-3 w-3" />
                      {formatTimeArabic(slot.time)}
                    </span>
                    <h2 className="mt-0.5 text-lg font-extrabold text-[#0A1628] dark:text-white">
                      {slot.label}
                    </h2>
                  </div>

                  <div className="rounded-2xl bg-white px-3 py-1.5 text-center shadow-xs ring-1 ring-slate-200/70 dark:bg-[#0B111C] dark:ring-white/10">
                    <span className="tabular-nums block text-xl font-extrabold leading-none text-[#EA580C] dark:text-[#FB923C]">
                      {slot.units}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">وحدة</span>
                  </div>
                </div>

                {/* Status Detail */}
                {isTaken ? (
                  <div className="mt-3.5 flex items-center gap-2.5 rounded-2xl bg-white/80 p-2.5 dark:bg-[#0B111C]/70">
                    <MemberAvatar id={log.givenById} name={log.givenByName} size="sm" />
                    <div className="min-w-0 flex-1 text-xs">
                      <p className="flex items-center gap-1 font-extrabold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span>اتاخدت {formatTimeArabic(log.takenAt)}</span>
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        بواسطة {log.givenByName}
                        {log.injectionSite ? ` • ${SITE_LABEL_MAP[log.injectionSite]}` : ''}
                      </p>
                    </div>
                  </div>
                ) : isOverdue ? (
                  <p className="mt-3.5 flex items-center gap-1.5 text-xs font-extrabold text-rose-600 dark:text-rose-400">
                    <ShieldAlert className="h-4 w-4 shrink-0 animate-pulse" />
                    متأخرة بـ {formatRelativeMinutes(minutesDelta)}
                  </p>
                ) : isDueNow ? (
                  <p className="mt-3.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                    {minutesDelta <= 0
                      ? 'ميعاد الجرعة الآن'
                      : `فاضل ${formatRelativeMinutes(minutesDelta)}`}
                  </p>
                ) : (
                  <p className="mt-3.5 text-xs font-medium text-slate-400">
                    الموعد بعد {formatRelativeMinutes(minutesDelta)}
                  </p>
                )}
              </div>

              {/* Action CTA */}
              <div className="mt-4">
                {isTaken ? (
                  <button
                    type="button"
                    onClick={() => onLogSlot(slot)}
                    className="w-full rounded-2xl bg-white/80 py-2.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-500/20 transition hover:bg-white dark:bg-white/[0.05] dark:text-emerald-300"
                  >
                    مسجلة اليوم ✓
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onLogSlot(slot)}
                    className={`flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-xs font-extrabold text-white shadow-sm transition active:scale-[0.98] ${
                      isOverdue
                        ? 'bg-rose-600 hover:bg-rose-700'
                        : 'bg-[#0B6E63] hover:bg-[#08554C] dark:bg-[#14B8A6] dark:text-slate-950 dark:hover:bg-[#2DD4BF]'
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
      </div>

      {/* Clean Quick Footer Actions */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-white/[0.06]">
        <button
          type="button"
          onClick={onQuickGlucose}
          className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-500/18 dark:text-rose-400"
        >
          <Droplets className="h-3.5 w-3.5" />
          <span>تسجيل قياس سكر</span>
        </button>

        <button
          type="button"
          onClick={onLogExtraDose}
          className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/10"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>جرعة إضافية</span>
        </button>
      </div>
    </section>
  );
}
