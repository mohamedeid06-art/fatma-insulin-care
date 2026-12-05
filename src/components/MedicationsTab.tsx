import { AlertTriangle, Edit3, Pill, Plus, Trash2 } from 'lucide-react';
import { InsulinPenVisual } from './InsulinPenVisual';
import { PillStripVisual } from './PillStripVisual';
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
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <InsulinPenVisual
          config={config}
          activeMember={activeMember}
          onCalibrate={onCalibratePen}
          onOpenNewPen={onOpenNewPen}
        />
      </div>

      <section className="afia-card rounded-[28px] p-5 sm:p-6 lg:col-span-7">
        <div className="mb-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0B6E63]/10 text-[#0B6E63] dark:bg-[#2DD4BF]/12 dark:text-[#2DD4BF]">
              <Pill className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0A1628] dark:text-white">
                مخزون الأدوية والشرائط
              </h3>
              <p className="text-xs text-slate-400">
                متابعة عدد الحبوب المتبقية في كل شريط والاحتياطي
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onAddMedication}
            className="inline-flex items-center gap-1 rounded-full bg-[#0B6E63] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#08554C]"
          >
            <Plus className="h-4 w-4" />
            <span>دواء جديد</span>
          </button>
        </div>

        {medications.length === 0 ? (
          <div className="rounded-2xl bg-slate-50/80 p-8 text-center dark:bg-white/[0.03]">
            <p className="text-sm font-bold text-slate-500 dark:text-slate-300">
              لا توجد أدوية إضافية مضافة حتى الآن
            </p>
            <p className="mt-1 text-xs text-slate-400">
              أضف أي أدوية فموية أو شرائط لتتبعها مع العيلة
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {medications.map((med) => {
              const low = med.remainingInStrip <= med.lowStockThreshold;
              return (
                <div
                  key={med.id}
                  className="flex flex-col justify-between rounded-2xl bg-slate-50/80 p-4 ring-1 ring-slate-200/70 dark:bg-white/[0.03] dark:ring-white/[0.06]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-extrabold text-[#0A1628] dark:text-white">
                          {med.name}
                        </h4>
                        <span className="mt-0.5 inline-block text-xs font-semibold text-slate-400">
                          {med.doseAmount} {med.doseUnit} •{' '}
                          {med.scheduleTimes.map((t) => formatTimeArabic(t)).join(' • ')}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditMedication(med)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-700 dark:hover:bg-slate-800"
                          title="تعديل"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteMedication(med)}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                          title="حذف"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {med.notes && (
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        {med.notes}
                      </p>
                    )}
                  </div>

                  <div className="mt-3.5 space-y-2 border-t border-slate-200/60 pt-3 dark:border-white/[0.06]">
                    <PillStripVisual
                      total={med.pillsPerStrip}
                      remaining={med.remainingInStrip}
                      low={low}
                    />
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span
                        className={
                          low
                            ? 'flex items-center gap-1 text-rose-600 dark:text-rose-400'
                            : 'text-slate-600 dark:text-slate-300'
                        }
                      >
                        {low && <AlertTriangle className="h-3 w-3" />}
                        متبقي: {med.remainingInStrip}/{med.pillsPerStrip} {med.doseUnit}
                      </span>
                      <span className="text-slate-400">احتياطي: {med.reserveStrips}</span>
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
