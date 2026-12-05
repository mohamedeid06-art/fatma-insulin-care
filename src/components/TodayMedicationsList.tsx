import { CheckCircle2, Clock, Pill, Plus } from 'lucide-react';
import { PillStripVisual } from './PillStripVisual';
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
    <section className="afia-card rounded-[28px] p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0B6E63]/10 text-[#0B6E63] dark:bg-[#2DD4BF]/12 dark:text-[#2DD4BF]">
            <Pill className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-[#0A1628] dark:text-white">
              الأدوية والشرائط اليوم
            </h3>
            <p className="text-xs text-slate-400">
              جدول الحبوب ومتابعة المتبقي في كل شريط
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onAddMedication}
          className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3.5 py-2 text-xs font-bold text-[#0A1628] transition hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-100 dark:hover:bg-white/10"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>إضافة دواء</span>
        </button>
      </div>

      {scheduledItems.length === 0 ? (
        <div className="rounded-2xl bg-slate-50/80 p-6 text-center dark:bg-white/[0.03]">
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
            مفيش أدوية تانية متضافة حالياً
          </p>
          <p className="mt-1 text-xs text-slate-400">
            أضف أي حبوب بتاخدها ماما لمتابعة مواعيدها وعدد الحبوب المتبقية في الشريط
          </p>
          <button
            type="button"
            onClick={onAddMedication}
            className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#0B6E63] px-4 py-2 text-xs font-bold text-white hover:bg-[#08554C]"
          >
            <Plus className="h-3.5 w-3.5" />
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
                className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5 transition ${
                  isTaken
                    ? 'bg-emerald-500/[0.07] ring-1 ring-emerald-500/20'
                    : isOverdue
                      ? 'bg-rose-500/[0.07] ring-1 ring-rose-500/30'
                      : 'bg-slate-50/80 ring-1 ring-slate-200/60 dark:bg-white/[0.03] dark:ring-white/[0.06]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-[#0A1628] dark:text-white">
                      {med.name}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600 ring-1 ring-slate-200/80 dark:bg-slate-900 dark:text-slate-300 dark:ring-white/10">
                      {med.doseAmount} {med.doseUnit}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                      <Clock className="h-3 w-3" />
                      {formatTimeArabic(timeStr)}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-2.5">
                    <PillStripVisual
                      total={med.pillsPerStrip}
                      remaining={med.remainingInStrip}
                      low={lowStock}
                    />
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {med.remainingInStrip}/{med.pillsPerStrip} {med.doseUnit}
                    </span>
                    {isTaken && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        اتاخدت {formatTimeArabic(log.takenAt)} ({log.givenByName})
                      </span>
                    )}
                  </div>
                </div>

                {isTaken ? (
                  <span className="rounded-full bg-emerald-500/15 px-3 py-1.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                    تم ✓
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onTakeDose(med, slotKey, timeStr)}
                    className={`min-h-[40px] rounded-2xl px-4 py-2 text-xs font-extrabold text-white transition active:scale-95 ${
                      isOverdue
                        ? 'bg-rose-600 hover:bg-rose-700'
                        : 'bg-[#0B6E63] hover:bg-[#08554C]'
                    }`}
                  >
                    تسجيل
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
