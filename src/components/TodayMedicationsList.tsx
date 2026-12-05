import { AlertTriangle, CheckCircle2, Clock, Pill, Plus } from 'lucide-react';
import { formatTimeArabic, getMedicationSlotStatus } from '../lib/timeUtils';
import type { DoseLog, Medication } from '../types';

interface TodayMedicationsListProps {
  medications: Medication[];
  todayLogs: DoseLog[];
  onTakeDose: (med: Medication, slotKey: string, timeStr: string) => void;
  onAddMedication: () => void;
}

export function TodayMedicationsList({
  medications,
  todayLogs,
  onTakeDose,
  onAddMedication,
}: TodayMedicationsListProps) {
  const activeMeds = medications.filter((m) => m.active);

  const scheduledItems = activeMeds
    .flatMap((med) =>
      med.scheduleTimes.map((timeStr) => ({
        med,
        timeStr,
        ...getMedicationSlotStatus(med, timeStr, todayLogs),
      }))
    )
    .sort((a, b) => a.timeStr.localeCompare(b.timeStr));

  return (
    <section className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#131E29] sm:p-5">
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-500/12 text-[#0D7C73] dark:text-[#2DD4BF]">
            <Pill className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              باقي العلاج والحبوب اليوم
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              متابعة الشرائط والمواعيد اليومية
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onAddMedication}
          className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Plus className="h-4 w-4" />
          <span>إضافة دواء</span>
        </button>
      </div>

      {scheduledItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center dark:border-slate-800 dark:bg-slate-900/40">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            مفيش أدوية تانية متضافة حالياً
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            تقدر تضيف أي حبوب أو أدوية بتاخدها ماما وتتابع كام حباية فاضلة في الشريط
          </p>
          <button
            type="button"
            onClick={onAddMedication}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#0D7C73] px-4 py-2 text-xs font-bold text-white"
          >
            <Plus className="h-4 w-4" />
            أضف أول دواء
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {scheduledItems.map(({ med, timeStr, slotKey, log, state }) => {
            const isTaken = state === 'taken' && log;
            const isOverdue = state === 'overdue';
            const lowStock = med.remainingInStrip <= med.lowStockThreshold;

            return (
              <div
                key={slotKey}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                  isTaken
                    ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                    : isOverdue
                      ? 'border-rose-300 bg-rose-50/70 dark:border-rose-900/70 dark:bg-rose-950/25'
                      : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/40'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {med.name}
                    </span>
                    <span className="rounded-lg bg-white px-2 py-0.5 text-xs font-bold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
                      {med.doseAmount} {med.doseUnit}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3 w-3" />
                      {formatTimeArabic(timeStr)}
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    {isTaken ? (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        اتاخدت {formatTimeArabic(log.takenAt)} ({log.givenByName})
                      </span>
                    ) : (
                      <span
                        className={
                          isOverdue
                            ? 'font-bold text-rose-600 dark:text-rose-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }
                      >
                        {isOverdue ? 'متأخرة عن الميعاد' : 'في انتظار الجرعة'}
                      </span>
                    )}

                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        lowStock
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {lowStock && <AlertTriangle className="h-3 w-3" />}
                      متبقي في الشريط: {med.remainingInStrip} {med.doseUnit}
                    </span>
                  </div>
                </div>

                {isTaken ? (
                  <span className="rounded-xl bg-emerald-600/15 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    تم ✓
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onTakeDose(med, slotKey, timeStr)}
                    className={`min-h-[42px] rounded-xl px-4 py-2 text-xs font-bold text-white transition active:scale-95 ${
                      isOverdue
                        ? 'bg-rose-600 hover:bg-rose-700'
                        : 'bg-[#0D7C73] hover:bg-[#095E57]'
                    }`}
                  >
                    تسجيل الجرعة
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
