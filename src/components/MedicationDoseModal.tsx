import { useEffect, useState } from 'react';
import { Check, Pill, X } from 'lucide-react';
import { formatTimeArabic } from '../lib/timeUtils';
import type { FamilyMember, Medication } from '../types';

interface MedicationDoseModalProps {
  isOpen: boolean;
  medication: Medication | null;
  slotKey: string;
  timeStr: string;
  members: FamilyMember[];
  activeMember: FamilyMember | null;
  onClose: () => void;
  onSubmit: (payload: {
    medication: Medication;
    slotKey: string;
    slotLabel: string;
    givenBy: FamilyMember;
    amount: number;
    overrideRemainingInStrip?: number;
    openNewStrip?: boolean;
    notes?: string;
  }) => Promise<void>;
}

export function MedicationDoseModal({
  isOpen,
  medication,
  slotKey,
  timeStr,
  members,
  activeMember,
  onClose,
  onSubmit,
}: MedicationDoseModalProps) {
  const [givenById, setGivenById] = useState(activeMember?.id || members[0]?.id || '');
  const [openNewStrip, setOpenNewStrip] = useState(false);
  const [customRemaining, setCustomRemaining] = useState(false);
  const [remainingInput, setRemainingInput] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen || !medication) return;
    setGivenById(activeMember?.id || members[0]?.id || '');
    const needsNewStrip = medication.remainingInStrip === 0 && medication.reserveStrips > 0;
    setOpenNewStrip(needsNewStrip);
    setCustomRemaining(false);
    const base = needsNewStrip ? medication.pillsPerStrip : medication.remainingInStrip;
    setRemainingInput(String(Math.max(0, base - medication.doseAmount)));
    setNotes('');
  }, [isOpen, medication, activeMember?.id, members]);

  if (!isOpen || !medication) return null;

  const baseRemaining = openNewStrip ? medication.pillsPerStrip : medication.remainingInStrip;
  const autoAfter = Math.max(0, baseRemaining - medication.doseAmount);
  const selectedMember = members.find((m) => m.id === givenById) || activeMember || members[0];

  const handleSave = async () => {
    if (!selectedMember) return;
    setSaving(true);
    try {
      const overrideVal = customRemaining ? Number(remainingInput) : undefined;
      await onSubmit({
        medication,
        slotKey,
        slotLabel: `ميعاد ${formatTimeArabic(timeStr)}`,
        givenBy: selectedMember,
        amount: medication.doseAmount,
        overrideRemainingInStrip:
          typeof overrideVal === 'number' && !Number.isNaN(overrideVal) ? overrideVal : undefined,
        openNewStrip,
        notes: notes.trim() || undefined,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:items-center">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#131E29]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0D7C73]/15 text-[#0D7C73] dark:text-[#2DD4BF]">
              <Pill className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {medication.name}
              </h2>
              <p className="text-xs text-slate-500">
                الجرعة: {medication.doseAmount} {medication.doseUnit} • ميعاد {formatTimeArabic(timeStr)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
              مين اللي اداها الدواء؟
            </label>
            <div className="flex flex-wrap gap-1.5">
              {members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setGivenById(m.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                    m.id === givenById
                      ? 'bg-[#0D7C73] text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {m.name}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
            <label className="mb-2 flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={openNewStrip}
                onChange={(e) => {
                  const next = e.target.checked;
                  setOpenNewStrip(next);
                  const b = next ? medication.pillsPerStrip : medication.remainingInStrip;
                  setRemainingInput(String(Math.max(0, b - medication.doseAmount)));
                }}
                className="h-4 w-4 accent-[#0D7C73]"
              />
              <span>فتح شريط جديد قبل أخذ الجرعة (الاحتياطي: {medication.reserveStrips} شريط)</span>
            </label>

            <div className="flex items-center justify-between gap-2">
              <div className="text-xs">
                <span className="block text-slate-500">المتبقي في الشريط بعد الجرعة:</span>
                <strong className="text-sm font-bold text-[#0D7C73] dark:text-[#2DD4BF]">
                  {customRemaining ? remainingInput || 0 : autoAfter} {medication.doseUnit} (من{' '}
                  {medication.pillsPerStrip})
                </strong>
              </div>
              <button
                type="button"
                onClick={() => setCustomRemaining((v) => !v)}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {customRemaining ? 'تلقائي' : 'تعديل العدد'}
              </button>
            </div>

            {customRemaining && (
              <input
                type="number"
                min={0}
                max={medication.pillsPerStrip}
                value={remainingInput}
                onChange={(e) => setRemainingInput(e.target.value)}
                className="tabular-nums mt-2.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
              ملاحظة (اختياري)
            </label>
            <input
              type="text"
              placeholder="مثال: بعد الأكل"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#0D7C73] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#0D7C73] py-3 text-sm font-bold text-white hover:bg-[#095E57] disabled:opacity-45"
          >
            <Check className="h-4 w-4" />
            <span>{saving ? 'جاري التسجيل...' : 'تأكيد تسجيل الجرعة'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}
