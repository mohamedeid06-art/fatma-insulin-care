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
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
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
    <div className="space-y-4">
      {/* Date Navigator & Export Actions */}
      <section className="print-card rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#131E29] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedDateKey((d) => shiftDateKey(d, -1))}
              className="no-print flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              title="اليوم السابق"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="min-w-[140px] text-center">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {formatDateArabic(selectedDateKey)}
              </h2>
              <span className="tabular-nums text-xs text-slate-500">{selectedDateKey}</span>
            </div>
            <button
              type="button"
              disabled={selectedDateKey >= todayKey}
              onClick={() => setSelectedDateKey((d) => shiftDateKey(d, 1))}
              className="no-print flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              title="اليوم التالي"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          </div>

          <div className="no-print flex items-center gap-2">
            <button
              type="button"
              onClick={handleShareWhatsapp}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Share2 className="h-4 w-4" />
              <span>ملخص واتساب</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Printer className="h-4 w-4" />
              <span>طباعة للدكتور</span>
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="no-print mt-4 flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'الكل' },
            { id: 'insulin', label: 'الأنسولين' },
            { id: 'medication', label: 'الحبوب' },
            { id: 'glucose', label: 'السكر' },
            { id: 'pen_change', label: 'تغيير القلم' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id as FilterType)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                filter === item.id
                  ? 'bg-[#0D7C73] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* Timeline */}
      <section className="space-y-2.5">
        {dayLogs.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#131E29] dark:text-slate-400">
            لا توجد سجلات في هذا اليوم.
          </div>
        ) : (
          dayLogs.map((log) => {
            const isInsulin = log.type === 'insulin';
            const isGlucose = log.type === 'glucose';
            const isPenChange = log.type === 'pen_change';

            return (
              <div
                key={log.id}
                className="print-card rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#131E29]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                        isInsulin
                          ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                          : isGlucose
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                            : isPenChange
                              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                              : 'bg-[#0D7C73]/15 text-[#0D7C73] dark:text-[#2DD4BF]'
                      }`}
                    >
                      {isInsulin ? (
                        <Syringe className="h-5 w-5" />
                      ) : isGlucose ? (
                        <Droplets className="h-5 w-5" />
                      ) : isPenChange ? (
                        <RefreshCw className="h-5 w-5" />
                      ) : (
                        <Pill className="h-5 w-5" />
                      )}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {log.medicationName || 'أنسولين نوفورابيد'}
                          {log.slotLabel ? ` — ${log.slotLabel}` : ''}
                        </span>
                        <span className="tabular-nums rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                          {log.amount} {log.unit}
                        </span>
                        {log.wasDoubleDoseOverride && (
                          <span className="rounded-md bg-rose-500/15 px-2 py-0.5 text-[11px] font-bold text-rose-600 dark:text-rose-300">
                            تأكيد جرعة متقاربة
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span>الساعة {formatTimeArabic(log.takenAt)}</span>
                        <span>• بواسطة: <strong className="text-slate-700 dark:text-slate-200">{log.givenByName}</strong></span>
                        {typeof log.remainingAfter === 'number' && (
                          <span>
                            • المتبقي بعدها: {log.remainingAfter} {log.unit}
                            {typeof log.remainingMlAfter === 'number'
                              ? ` (${log.remainingMlAfter} مل)`
                              : ''}
                          </span>
                        )}
                        {log.injectionSite && (
                          <span>• المكان: {SITE_LABEL_MAP[log.injectionSite] || log.injectionSite}</span>
                        )}
                        {log.bloodGlucose && (
                          <span className="font-bold text-rose-600 dark:text-rose-400">
                            • السكر: {log.bloodGlucose} mg/dL
                          </span>
                        )}
                      </div>

                      {log.notes && (
                        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                          ملاحظة: {log.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPendingDelete(log)}
                    className="no-print rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"
                    title="تراجع / حذف"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {pendingDelete?.id === log.id && (
                  <div className="no-print mt-3 rounded-xl border border-rose-200 bg-rose-50/80 p-3 dark:border-rose-900 dark:bg-rose-950/30">
                    <p className="text-xs font-bold text-rose-900 dark:text-rose-200">
                      عايز تحذف السجل ده؟
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(log.type === 'insulin' || log.type === 'medication') && (
                        <button
                          type="button"
                          disabled={busyId === log.id}
                          onClick={() => handleDelete(log, true)}
                          className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white"
                        >
                          حذف + إرجاع {log.amount} {log.unit} للرصيد
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busyId === log.id}
                        onClick={() => handleDelete(log, false)}
                        className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-rose-700 ring-1 ring-rose-300 dark:bg-slate-900 dark:text-rose-300"
                      >
                        حذف السجل فقط
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(null)}
                        className="rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
                      >
                        إلغاء
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
