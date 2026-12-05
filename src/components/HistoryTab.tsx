import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Droplets,
  Pill,
  Printer,
  RefreshCw,
  Share2,
  Syringe,
  Trash2,
} from 'lucide-react';
import { GlucoseChart } from './GlucoseChart';
import { MemberAvatar } from './MemberAvatar';
import { SITE_LABEL_MAP } from '../lib/defaults';
import {
  buildWhatsappSummary,
  formatDateArabic,
  formatTimeArabic,
  getLocalDateKey,
  shiftDateKey,
} from '../lib/timeUtils';
import type { DoseLog, FamilyConfig, LogType, Medication } from '../types';

interface HistoryTabProps {
  config: FamilyConfig;
  medications: Medication[];
  logs: DoseLog[];
  onDeleteLog: (log: DoseLog, restoreStock: boolean) => Promise<void>;
}

type FilterType = 'all' | LogType;

export function HistoryTab({
  config,
  medications,
  logs,
  onDeleteLog,
}: HistoryTabProps) {
  const [selectedDateKey, setSelectedDateKey] = useState(() => getLocalDateKey());
  const [filter, setFilter] = useState<FilterType>('all');
  const [pendingDelete, setPendingDelete] = useState<DoseLog | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const todayKey = getLocalDateKey();

  const dayLogs = useMemo(
    () =>
      logs
        .filter((l) => l.dateKey === selectedDateKey)
        .filter((l) => (filter === 'all' ? true : l.type === filter))
        .sort((a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime()),
    [logs, selectedDateKey, filter]
  );

  const handleShareWhatsapp = () => {
    const rawDayLogs = logs.filter((l) => l.dateKey === selectedDateKey);
    const text = buildWhatsappSummary(config, selectedDateKey, rawDayLogs, medications);
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleDelete = async (log: DoseLog, restore: boolean) => {
    setBusyId(log.id);
    try {
      await onDeleteLog(log, restore);
      setPendingDelete(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-5">
        <GlucoseChart logs={logs} />

        <section className="afia-card print-card rounded-[28px] p-5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setSelectedDateKey((d) => shiftDateKey(d, -1))}
              className="no-print flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-200"
              title="اليوم السابق"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="text-center">
              <h2 className="text-base font-extrabold text-[#0A1628] dark:text-white">
                {formatDateArabic(selectedDateKey)}
              </h2>
              <span className="tabular-nums text-xs text-slate-400">{selectedDateKey}</span>
            </div>
            <button
              type="button"
              disabled={selectedDateKey >= todayKey}
              onClick={() => setSelectedDateKey((d) => shiftDateKey(d, 1))}
              className="no-print flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-35 dark:bg-white/[0.06] dark:text-slate-200"
              title="اليوم التالي"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          </div>

          <div className="no-print mt-4 flex gap-2">
            <button
              type="button"
              onClick={handleShareWhatsapp}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700"
            >
              <Share2 className="h-4 w-4" />
              <span>ملخص واتساب</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-slate-100 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-200"
            >
              <Printer className="h-4 w-4" />
              <span>طباعة للدكتور</span>
            </button>
          </div>
        </section>
      </div>

      {/* Connected Editorial Timeline */}
      <section className="afia-card rounded-[28px] p-5 sm:p-6 lg:col-span-7">
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-[#0A1628] dark:text-white">
            سجل اليوم الزمني
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'الكل' },
              { id: 'insulin', label: 'الأنسولين' },
              { id: 'medication', label: 'الحبوب' },
              { id: 'glucose', label: 'السكر' },
              { id: 'pen_change', label: 'الأقلام' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id as FilterType)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  filter === item.id
                    ? 'bg-[#0B6E63] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {dayLogs.length === 0 ? (
          <div className="rounded-2xl bg-slate-50/80 p-8 text-center text-sm text-slate-400 dark:bg-white/[0.03]">
            لا توجد سجلات في هذا اليوم.
          </div>
        ) : (
          <div className="relative space-y-4 before:absolute before:bottom-3 before:right-5 before:top-3 before:w-px before:bg-slate-200 dark:before:bg-white/10">
            {dayLogs.map((log) => {
              const isInsulin = log.type === 'insulin';
              const isGlucose = log.type === 'glucose';
              const isPenChange = log.type === 'pen_change';

              return (
                <div key={log.id} className="print-card relative pr-12">
                  <div
                    className={`absolute right-0 top-1 flex h-10 w-10 items-center justify-center rounded-full ring-4 ring-white dark:ring-[#0F1623] ${
                      isInsulin
                        ? 'bg-orange-500/15 text-[#EA580C] dark:text-[#FB923C]'
                        : isGlucose
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                          : isPenChange
                            ? 'bg-amber-500/15 text-amber-600'
                            : 'bg-[#0B6E63]/15 text-[#0B6E63] dark:text-[#2DD4BF]'
                    }`}
                  >
                    {isInsulin ? (
                      <Syringe className="h-4 w-4" />
                    ) : isGlucose ? (
                      <Droplets className="h-4 w-4" />
                    ) : isPenChange ? (
                      <RefreshCw className="h-4 w-4" />
                    ) : (
                      <Pill className="h-4 w-4" />
                    )}
                  </div>

                  <div className="rounded-2xl bg-slate-50/80 p-3.5 ring-1 ring-slate-200/60 dark:bg-white/[0.03] dark:ring-white/[0.06]">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-[#0A1628] dark:text-white">
                            {log.medicationName || 'أنسولين نوفورابيد'}
                            {log.slotLabel ? ` — ${log.slotLabel}` : ''}
                          </span>
                          <span className="tabular-nums rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-[#0A1628] ring-1 ring-slate-200 dark:bg-slate-900 dark:text-white dark:ring-white/10">
                            {log.amount} {log.unit}
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1.5">
                            <MemberAvatar id={log.givenById} name={log.givenByName} size="xs" />
                            <strong className="text-slate-700 dark:text-slate-200">
                              {log.givenByName}
                            </strong>
                          </span>
                          <span>• {formatTimeArabic(log.takenAt)}</span>
                          {typeof log.remainingAfter === 'number' && (
                            <span>
                              • متبقي: {log.remainingAfter} {log.unit}
                            </span>
                          )}
                          {log.injectionSite && (
                            <span>• {SITE_LABEL_MAP[log.injectionSite]}</span>
                          )}
                          {log.bloodGlucose && (
                            <span className="font-bold text-rose-600 dark:text-rose-400">
                              • سكر {log.bloodGlucose}
                            </span>
                          )}
                        </div>

                        {log.notes && (
                          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                            {log.notes}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setPendingDelete(log)}
                        className="no-print rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"
                        title="حذف / تراجع"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {pendingDelete?.id === log.id && (
                      <div className="no-print mt-3 rounded-xl bg-rose-500/10 p-3">
                        <p className="text-xs font-bold text-rose-700 dark:text-rose-300">
                          تأكيد حذف السجل؟
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {(log.type === 'insulin' || log.type === 'medication') && (
                            <button
                              type="button"
                              disabled={busyId === log.id}
                              onClick={() => handleDelete(log, true)}
                              className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white"
                            >
                              حذف + إرجاع {log.amount} {log.unit} للرصيد
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busyId === log.id}
                            onClick={() => handleDelete(log, false)}
                            className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-rose-700 dark:bg-slate-900 dark:text-rose-300"
                          >
                            حذف السجل فقط
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(null)}
                            className="px-2 py-1.5 text-xs font-bold text-slate-500"
                          >
                            إلغاء
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
