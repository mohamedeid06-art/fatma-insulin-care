import { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  Check,
  ChevronDown,
  Droplets,
  Minus,
  Plus,
  ShieldCheck,
  Syringe,
  X,
} from 'lucide-react';
import { BodySitePicker } from './BodySitePicker';
import { MemberAvatar } from './MemberAvatar';
import { INJECTION_SITES } from '../lib/defaults';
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
  targetSlot: InsulinSlot | null;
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
  const [showExtras, setShowExtras] = useState(false);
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
    setShowExtras(false);
    setCustomRemaining(false);
    setRemainingMode('units');
    setRemainingInput(
      String(Math.max(0, insulin.remainingUnits - (targetSlot ? targetSlot.units : 10)))
    );
    setSlotLabel(targetSlot?.label || 'جرعة إضافية');
    setBloodGlucose('');
    setNotes('');
    setOverrideConfirmed(false);
    setStepTwoReady(false);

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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="animate-sheet-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[32px] bg-white p-5 shadow-2xl ring-1 ring-slate-200/70 dark:bg-[#0F1623] dark:ring-white/10 sm:rounded-[32px] sm:p-6">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 dark:bg-slate-700 sm:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500/12 text-[#EA580C] dark:text-[#FB923C]">
              <Syringe className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#0A1628] dark:text-white">
                {targetSlot ? `جرعة ${targetSlot.label}` : 'جرعة أنسولين إضافية'}
              </h2>
              <p className="text-xs font-medium text-slate-400">
                {insulin.name} • المتبقي بالقلم بعد الجرعة: {displayRemaining} وحدة ({formatMl(displayRemaining, insulin.unitsPerMl)} مل)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-slate-100 p-2 text-slate-500 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Double Dose Guard */}
        {doubleDose.hasWarning && (
          <div className="mt-4 rounded-2xl bg-rose-500/10 p-4 ring-1 ring-rose-500/35">
            <div className="flex items-start gap-2.5">
              <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
              <div className="text-xs">
                <h3 className="text-sm font-extrabold text-rose-700 dark:text-rose-300">
                  تنبيه أمان: احتمال تكرار الجرعة!
                </h3>
                <p className="mt-1 leading-relaxed text-rose-700/90 dark:text-rose-200/90">
                  {doubleDose.reason}
                </p>
                <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-xl bg-white/80 p-2.5 font-bold text-rose-900 dark:bg-slate-900/70 dark:text-rose-200">
                  <input
                    type="checkbox"
                    checked={overrideConfirmed}
                    onChange={(e) => {
                      setOverrideConfirmed(e.target.checked);
                      setStepTwoReady(false);
                    }}
                    className="h-4 w-4 accent-rose-600"
                  />
                  <span>تأكدت بنفسي أن ماما تحتاج هذه الجرعة فعلاً</span>
                </label>
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 space-y-4">
          {!targetSlot && (
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-500">
                وصف الجرعة
              </label>
              <input
                type="text"
                value={slotLabel}
                onChange={(e) => setSlotLabel(e.target.value)}
                placeholder="مثال: قبل العشاء أو جرعة تصحيحية"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-[#0A1628] focus:border-[#0B6E63] focus:bg-white focus:outline-none dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
              />
            </div>
          )}

          {/* Caregiver Avatar Chips */}
          <div>
            <label className="mb-2 block text-xs font-bold text-slate-500">
              بواسطة مين؟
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
                    className={`flex items-center gap-1.5 rounded-full py-1 pl-3 pr-1 text-xs font-bold transition ${
                      active
                        ? 'bg-[#0B6E63] text-white shadow-xs dark:bg-[#14B8A6] dark:text-slate-950'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-300'
                    }`}
                  >
                    <MemberAvatar id={member.id} name={member.name} size="xs" />
                    <span>{member.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Giant Clean Unit Stepper */}
          <div className="flex items-center justify-between rounded-2xl bg-slate-50/90 px-4 py-3.5 ring-1 ring-slate-200/70 dark:bg-white/[0.03] dark:ring-white/[0.07]">
            <div>
              <span className="block text-xs font-bold text-slate-500">الجرعة المعطاة</span>
              <span className="text-[11px] text-slate-400">
                تساوي {formatMl(units, insulin.unitsPerMl)} مل
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setUnits((u) => Math.max(1, u - 1));
                  setStepTwoReady(false);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-700 shadow-xs ring-1 ring-slate-200 active:scale-95 dark:bg-slate-800 dark:text-slate-100 dark:ring-white/10"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                min={1}
                max={150}
                value={units}
                onChange={(e) => {
                  setUnits(Math.max(1, Math.min(150, Number(e.target.value) || 1)));
                  setStepTwoReady(false);
                }}
                className="tabular-nums w-16 bg-transparent text-center text-3xl font-extrabold text-[#EA580C] focus:outline-none dark:text-[#FB923C]"
              />
              <button
                type="button"
                onClick={() => {
                  setUnits((u) => Math.min(150, u + 1));
                  setStepTwoReady(false);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-700 shadow-xs ring-1 ring-slate-200 active:scale-95 dark:bg-slate-800 dark:text-slate-100 dark:ring-white/10"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Interactive Anatomical Injection Site SVG */}
          <BodySitePicker
            value={injectionSite}
            lastUsedSite={lastUsedSite}
            onChange={(site) => setInjectionSite(site)}
          />

          {/* Collapsible Optional Details */}
          <div className="rounded-2xl bg-slate-50/80 ring-1 ring-slate-200/70 dark:bg-white/[0.03] dark:ring-white/[0.07]">
            <button
              type="button"
              onClick={() => setShowExtras((s) => !s)}
              className="flex w-full items-center justify-between px-4 py-3 text-xs font-bold text-slate-600 dark:text-slate-300"
            >
              <span>تفاصيل إضافية (تعديل رقم القلم • قياس السكر • ملاحظة)</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${showExtras ? 'rotate-180' : ''}`}
              />
            </button>

            {showExtras && (
              <div className="space-y-3 border-t border-slate-200/60 p-4 dark:border-white/[0.06]">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-600 dark:text-slate-300">
                      تصحيح المتبقي الظاهر على القلم
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomRemaining((prev) => {
                          const next = !prev;
                          if (next) setRemainingInput(String(autoRemaining));
                          return next;
                        });
                      }}
                      className="font-bold text-[#0B6E63] dark:text-[#2DD4BF]"
                    >
                      {customRemaining ? 'رجوع للحساب التلقائي' : 'تعديل الرقم يدوياً'}
                    </button>
                  </div>

                  {customRemaining && (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step={remainingMode === 'ml' ? '0.1' : '1'}
                        value={remainingInput}
                        onChange={(e) => setRemainingInput(e.target.value)}
                        className="tabular-nums flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold dark:border-white/10 dark:bg-slate-900"
                      />
                      <div className="flex overflow-hidden rounded-xl ring-1 ring-slate-200 dark:ring-white/10">
                        <button
                          type="button"
                          onClick={() => {
                            setRemainingMode('units');
                            setRemainingInput(String(displayRemaining));
                          }}
                          className={`px-3 py-2 text-xs font-bold ${
                            remainingMode === 'units'
                              ? 'bg-[#0B6E63] text-white'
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
                              ? 'bg-[#0B6E63] text-white'
                              : 'bg-white text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          مل
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-xs font-bold text-slate-500">
                      <Droplets className="h-3.5 w-3.5 text-rose-500" />
                      قياس السكر (اختياري)
                    </label>
                    <input
                      type="number"
                      min={20}
                      max={700}
                      placeholder="مثال: 145"
                      value={bloodGlucose}
                      onChange={(e) => setBloodGlucose(e.target.value)}
                      className="tabular-nums w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold dark:border-white/10 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-500">
                      ملاحظة (اختياري)
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: قبل الفطار"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-900"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 2-Step Confirmation CTA */}
        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            disabled={!canProceed || saving}
            onClick={handleConfirmClick}
            className={`flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-extrabold text-white shadow-sm transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 ${
              stepTwoReady
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : doubleDose.hasWarning
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-[#0B6E63] hover:bg-[#08554C]'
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
            className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-300"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}
