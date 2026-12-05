import { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  Check,
  Droplets,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Syringe,
  X,
} from 'lucide-react';
import { INJECTION_SITES, SITE_LABEL_MAP } from '../lib/defaults';
import { checkInsulinDoubleDose, formatMl } from '../lib/timeUtils';
import type {
  DoseLog,
  FamilyConfig,
  FamilyMember,
  InjectionSiteId,
  InsulinSlot,
} from '../types';

interface InsulinDoseModalProps {
  isOpen: boolean;
  config: FamilyConfig;
  targetSlot: InsulinSlot | null; // null = extra/correctional dose
  activeMember: FamilyMember | null;
  todayLogs: DoseLog[];
  recentInsulinLogs: DoseLog[];
  onClose: () => void;
  onSubmit: (payload: {
    slotId?: string;
    slotLabel: string;
    units: number;
    givenBy: FamilyMember;
    overrideRemainingUnits?: number;
    injectionSite?: InjectionSiteId;
    bloodGlucose?: number;
    notes?: string;
    wasDoubleDoseOverride?: boolean;
  }) => Promise<void>;
}

export function InsulinDoseModal({
  isOpen,
  config,
  targetSlot,
  activeMember,
  todayLogs,
  recentInsulinLogs,
  onClose,
  onSubmit,
}: InsulinDoseModalProps) {
  const { insulin, familyMembers } = config;
  const defaultUnits = targetSlot ? targetSlot.units : 10;

  const [units, setUnits] = useState(defaultUnits);
  const [givenById, setGivenById] = useState(activeMember?.id || familyMembers[0]?.id || '');
  const [customRemaining, setCustomRemaining] = useState(false);
  const [remainingMode, setRemainingMode] = useState<'units' | 'ml'>('units');
  const [remainingInput, setRemainingInput] = useState('');
  const [injectionSite, setInjectionSite] = useState<InjectionSiteId | undefined>(undefined);
  const [bloodGlucose, setBloodGlucose] = useState('');
  const [notes, setNotes] = useState('');
  const [slotLabel, setSlotLabel] = useState(targetSlot?.label || 'جرعة إضافية');
  const [overrideConfirmed, setOverrideConfirmed] = useState(false);
  const [stepTwoReady, setStepTwoReady] = useState(false);
  const [saving, setSaving] = useState(false);

  const lastUsedSite = useMemo(() => {
    const found = recentInsulinLogs.find((l) => l.type === 'insulin' && l.injectionSite);
    return found?.injectionSite;
  }, [recentInsulinLogs]);

  const doubleDose = useMemo(
    () =>
      checkInsulinDoubleDose(
        targetSlot?.id,
        todayLogs,
        recentInsulinLogs,
        insulin.cooldownMinutes
      ),
    [targetSlot?.id, todayLogs, recentInsulinLogs, insulin.cooldownMinutes]
  );

  useEffect(() => {
    if (!isOpen) return;
    setUnits(targetSlot ? targetSlot.units : 10);
    setGivenById(activeMember?.id || familyMembers[0]?.id || '');
    setCustomRemaining(false);
    setRemainingMode('units');
    setRemainingInput(String(Math.max(0, insulin.remainingUnits - (targetSlot ? targetSlot.units : 10))));
    setSlotLabel(targetSlot?.label || 'جرعة إضافية');
    setBloodGlucose('');
    setNotes('');
    setOverrideConfirmed(false);
    setStepTwoReady(false);

    // Suggest next injection site automatically (different from lastUsedSite)
    if (lastUsedSite) {
      const idx = INJECTION_SITES.findIndex((s) => s.id === lastUsedSite);
      const nextSite = INJECTION_SITES[(idx + 1) % INJECTION_SITES.length];
      setInjectionSite(nextSite?.id);
    } else {
      setInjectionSite('abdomen_right');
    }
  }, [isOpen, targetSlot, activeMember?.id, familyMembers, insulin.remainingUnits, lastUsedSite]);

  if (!isOpen) return null;

  const autoRemaining = Math.max(0, insulin.remainingUnits - units);
  const parsedCustomUnits =
    remainingMode === 'units'
      ? Math.round(Number(remainingInput))
      : Math.round(Number(remainingInput) * insulin.unitsPerMl);

  const displayRemaining =
    customRemaining && !Number.isNaN(parsedCustomUnits)
      ? Math.max(0, Math.min(insulin.penCapacityUnits, parsedCustomUnits))
      : autoRemaining;

  const selectedMember =
    familyMembers.find((m) => m.id === givenById) || activeMember || familyMembers[0];

  const canProceed =
    units > 0 &&
    units <= 150 &&
    Boolean(selectedMember) &&
    (!doubleDose.hasWarning || overrideConfirmed);

  const handleConfirmClick = async () => {
    if (!canProceed || !selectedMember) return;
    if (!stepTwoReady) {
      setStepTwoReady(true);
      return;
    }
    setSaving(true);
    try {
      const bgVal = Number(bloodGlucose);
      await onSubmit({
        slotId: targetSlot?.id,
        slotLabel: slotLabel.trim() || 'جرعة أنسولين',
        units,
        givenBy: selectedMember,
        overrideRemainingUnits: customRemaining ? displayRemaining : undefined,
        injectionSite,
        bloodGlucose:
          bloodGlucose.trim() && !Number.isNaN(bgVal) && bgVal >= 20 && bgVal <= 700
            ? bgVal
            : undefined,
        notes: notes.trim() || undefined,
        wasDoubleDoseOverride: doubleDose.hasWarning ? true : undefined,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-2 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#131E29]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-600 dark:text-orange-400">
              <Syringe className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                تسجيل جرعة {insulin.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {targetSlot ? `الميعاد: ${targetSlot.label}` : 'جرعة إضافية / تصحيحية'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Double Dose Safety Guard */}
        {doubleDose.hasWarning && (
          <div className="mt-4 rounded-2xl border-2 border-rose-500 bg-rose-50 p-4 dark:bg-rose-950/50">
            <div className="flex items-start gap-2.5">
              <AlertOctagon className="mt-0.5 h-6 w-6 shrink-0 text-rose-600 dark:text-rose-400" />
              <div className="text-sm">
                <h3 className="font-bold text-rose-800 dark:text-rose-200">
                  تحذير أمان: احتمال جرعة مزدوجة!
                </h3>
                <p className="mt-1 leading-relaxed text-rose-700 dark:text-rose-300">
                  {doubleDose.reason}
                </p>
                <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-xl bg-white/80 p-2.5 text-xs font-bold text-rose-900 ring-1 ring-rose-300 dark:bg-slate-900/70 dark:text-rose-200 dark:ring-rose-800">
                  <input
                    type="checkbox"
                    checked={overrideConfirmed}
                    onChange={(e) => {
                      setOverrideConfirmed(e.target.checked);
                      setStepTwoReady(false);
                    }}
                    className="h-4 w-4 accent-rose-600"
                  />
                  <span>تأكدت بنفسي إن ماما محتاجة الجرعة دي فعلاً ومفيش تكرار</span>
                </label>
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 space-y-4">
          {!targetSlot && (
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                وصف الجرعة
              </label>
              <input
                type="text"
                value={slotLabel}
                onChange={(e) => setSlotLabel(e.target.value)}
                placeholder="مثال: قبل العشاء أو جرعة تصحيحية"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-[#0D7C73] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          )}

          {/* Who gave the dose */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
              مين اللي ادّاها الجرعة؟
            </label>
            <div className="flex flex-wrap gap-2">
              {familyMembers.map((member) => {
                const active = member.id === givenById;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => {
                      setGivenById(member.id);
                      setStepTwoReady(false);
                    }}
                    className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                      active
                        ? 'bg-[#0D7C73] text-white shadow-xs dark:bg-[#2DD4BF] dark:text-slate-950'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {member.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Units Stepper */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                عدد الوحدات المعطاة
              </span>
              <span className="text-xs text-slate-500">
                ({formatMl(units, insulin.unitsPerMl)} مل)
              </span>
            </div>
            <div className="mt-3 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => {
                  setUnits((u) => Math.max(1, u - 1));
                  setStepTwoReady(false);
                }}
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-300 bg-white text-slate-800 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <Minus className="h-5 w-5" />
              </button>
              <div className="min-w-[96px] text-center">
                <input
                  type="number"
                  min={1}
                  max={150}
                  value={units}
                  onChange={(e) => {
                    const v = Math.max(1, Math.min(150, Number(e.target.value) || 1));
                    setUnits(v);
                    setStepTwoReady(false);
                  }}
                  className="tabular-nums w-24 rounded-xl bg-transparent text-center text-3xl font-bold text-orange-600 focus:outline-none dark:text-orange-400"
                />
                <span className="block text-xs font-semibold text-slate-500">وحدة</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUnits((u) => Math.min(150, u + 1));
                  setStepTwoReady(false);
                }}
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-300 bg-white text-slate-800 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Pen Remaining Cross-Check */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                  المتبقي في القلم بعد الجرعة
                </span>
                <span className="tabular-nums text-base font-bold text-[#0D7C73] dark:text-[#2DD4BF]">
                  {displayRemaining} وحدة ({formatMl(displayRemaining, insulin.unitsPerMl)} مل)
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCustomRemaining((prev) => {
                    const next = !prev;
                    if (next) {
                      setRemainingInput(
                        remainingMode === 'units'
                          ? String(autoRemaining)
                          : formatMl(autoRemaining, insulin.unitsPerMl)
                      );
                    }
                    return next;
                  });
                }}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {customRemaining ? 'حساب تلقائي' : 'تعديل الرقم الظاهر على القلم'}
              </button>
            </div>

            {customRemaining && (
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="number"
                  step={remainingMode === 'ml' ? '0.1' : '1'}
                  min={0}
                  max={remainingMode === 'units' ? insulin.penCapacityUnits : 3}
                  value={remainingInput}
                  onChange={(e) => setRemainingInput(e.target.value)}
                  className="tabular-nums flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                <div className="flex overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => {
                      setRemainingMode('units');
                      setRemainingInput(String(displayRemaining));
                    }}
                    className={`px-3 py-2 text-xs font-bold ${
                      remainingMode === 'units'
                        ? 'bg-[#0D7C73] text-white'
                        : 'bg-white text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    وحدة
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRemainingMode('ml');
                      setRemainingInput(formatMl(displayRemaining, insulin.unitsPerMl));
                    }}
                    className={`px-3 py-2 text-xs font-bold ${
                      remainingMode === 'ml'
                        ? 'bg-[#0D7C73] text-white'
                        : 'bg-white text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    مل
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Injection Site Rotation */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1 font-bold text-slate-600 dark:text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-[#0D7C73]" />
                مكان الحقنة (تدوير الأماكن)
              </span>
              {lastUsedSite && (
                <span className="text-[11px] text-slate-500">
                  آخر مرة: {SITE_LABEL_MAP[lastUsedSite]}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {INJECTION_SITES.map((site) => {
                const selected = injectionSite === site.id;
                const wasLast = lastUsedSite === site.id;
                return (
                  <button
                    key={site.id}
                    type="button"
                    onClick={() => setInjectionSite(site.id)}
                    className={`rounded-xl border px-2.5 py-2 text-right text-xs font-bold transition ${
                      selected
                        ? 'border-[#0D7C73] bg-[#0D7C73]/12 text-[#0D7C73] dark:border-[#2DD4BF] dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300'
                    }`}
                  >
                    <span>{site.label}</span>
                    {wasLast && (
                      <span className="mt-0.5 block text-[10px] font-medium text-amber-600 dark:text-amber-400">
                        (آخر مرة — يفضل التغيير)
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Blood Glucose + Notes */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                <Droplets className="h-3.5 w-3.5 text-rose-500" />
                قياس السكر قبل الحقنة (اختياري)
              </label>
              <input
                type="number"
                min={20}
                max={700}
                placeholder="مثال: 145"
                value={bloodGlucose}
                onChange={(e) => setBloodGlucose(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#0D7C73] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                ملاحظة سريعة (اختياري)
              </label>
              <input
                type="text"
                placeholder="مثال: أكلت كويس"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#0D7C73] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        </div>

        {/* 2-Step Confirmation CTA */}
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            disabled={!canProceed || saving}
            onClick={handleConfirmClick}
            className={`flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-bold text-white shadow-sm transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 ${
              stepTwoReady
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : doubleDose.hasWarning
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-[#0D7C73] hover:bg-[#095E57]'
            }`}
          >
            {saving ? (
              <span>جاري الحفظ والمزامنة...</span>
            ) : stepTwoReady ? (
              <>
                <ShieldCheck className="h-5 w-5" />
                <span>اضغط للتأكيد النهائي: {units} وحدة ({selectedMember?.name})</span>
              </>
            ) : (
              <>
                <Check className="h-5 w-5" />
                <span>تسجيل الجرعة ({units} وحدة)</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}
