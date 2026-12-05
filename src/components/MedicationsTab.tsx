import { AlertTriangle, Edit3, Pill, Plus, Trash2 } from 'lucide-react';
import { PenStatusCard } from './PenStatusCard';
import { formatTimeArabic } from '../lib/timeUtils';
import type { FamilyConfig, FamilyMember, Medication } from '../types';

interface MedicationsTabProps {
  config: FamilyConfig;
  medications: Medication[];
  activeMember: FamilyMember | null;
  onCalibratePen: (newUnits: number, reservePens?: number) => Promise<void>;
  onOpenNewPen: (member: FamilyMember) => Promise<void>;
  onAddMedication: () => void;
  onEditMedication: (med: Medication) => void;
  onDeleteMedication: (med: Medication) => Promise<void>;
}

export function MedicationsTab({
  config,
  medications,
  activeMember,
  onCalibratePen,
  onOpenNewPen,
  onAddMedication,
  onEditMedication,
  onDeleteMedication,
}: MedicationsTabProps) {
  return (
    <div className="space-y-4">
      <PenStatusCard
        config={config}
        activeMember={activeMember}
        onCalibrate={onCalibratePen}
        onOpenNewPen={onOpenNewPen}
      />

      <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131E29]">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0D7C73]/12 text-[#0D7C73] dark:text-[#2DD4BF]">
              <Pill className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                مخزون الأدوية والشرائط
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                متابعة عدد الحبوب المتبقية في كل شريط والاحتياطي
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onAddMedication}
            className="inline-flex items-center gap-1 rounded-xl bg-[#0D7C73] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#095E57]"
          >
            <Plus className="h-4 w-4" />
            <span>دواء جديد</span>
          </button>
        </div>

        {medications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
            لا توجد أدوية إضافية مضافة حتى الآن.
          </div>
        ) : (
          <div className="space-y-3">
            {medications.map((med) => {
              const pct = Math.min(
                100,
                Math.round((med.remainingInStrip / Math.max(1, med.pillsPerStrip)) * 100)
              );
              const low = med.remainingInStrip <= med.lowStockThreshold;
              return (
                <div
                  key={med.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                          {med.name}
                        </h4>
                        <span className="rounded-lg bg-white px-2 py-0.5 text-xs font-bold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
                          {med.doseAmount} {med.doseUnit}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        المواعيد:{' '}
                        {med.scheduleTimes.map((t) => formatTimeArabic(t)).join(' • ')}
                      </p>
                      {med.notes && (
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {med.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditMedication(med)}
                        className="rounded-xl p-2 text-slate-500 hover:bg-white hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        title="تعديل"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteMedication(med)}
                        className="rounded-xl p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        title="حذف"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span
                        className={
                          low
                            ? 'flex items-center gap-1 text-rose-600 dark:text-rose-400'
                            : 'text-slate-700 dark:text-slate-300'
                        }
                      >
                        {low && <AlertTriangle className="h-3.5 w-3.5" />}
                        المتبقي في الشريط: {med.remainingInStrip} من {med.pillsPerStrip}{' '}
                        {med.doseUnit}
                      </span>
                      <span className="text-slate-500">
                        الاحتياطي: {med.reserveStrips} شريط
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full ${
                          low ? 'bg-rose-500' : 'bg-[#0D7C73] dark:bg-[#2DD4BF]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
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
