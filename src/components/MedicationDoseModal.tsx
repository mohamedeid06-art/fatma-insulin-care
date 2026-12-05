import { useEffect, useState } from 'react';
import { Check, Pill, X } from 'lucide-react';
import { MemberAvatar } from './MemberAvatar';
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="animate-sheet-up w-full max-w-md rounded-t-[32px] bg-white p-5 shadow-2xl ring-1 ring-slate-200/70 dark:bg-[#0F1623] dark:ring-white/10 sm:rounded-[32px] sm:p-6">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 dark:bg-slate-700 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0B6E63]/12 text-[#0B6E63] dark:text-[#2DD4BF]">
              <Pill className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#0A1628] dark:text-white">
                {medication.name}
              </h2>
              <p className="text-xs text-slate-400">
                الجرعة: {medication.doseAmount} {medication.doseUnit} • {formatTimeArabic(timeStr)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-slate-100 p-2 text-slate-400 hover:bg-slate-200 dark:bg-white/[0.06]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-500">
              بواسطة مين؟
            </label>
            <div className="flex flex-wrap gap-1.5">
              {members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setGivenById(m.id)}
                  className={`flex items-center gap-1.5 rounded-full py-1 pl-3 pr-1 text-xs font-bold ${
                    m.id === givenById
                      ? 'bg-[#0B6E63] text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-white/[0.06] dark:text-slate-300'
                  }`}
                >
                  <MemberAvatar id={m.id} name={m.name} size="xs" />
                  <span>{m.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200/70 dark:bg-white/[0.03] dark:ring-white/[0.07]">
            <label className="mb-2.5 flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={openNewStrip}
                onChange={(e) => {
                  const next = e.target.checked;
                  setOpenNewStrip(next);
                  const b = next ? medication.pillsPerStrip : medication.remainingInStrip;
                  setRemainingInput(String(Math.max(0, b - medication.doseAmount)));
                }}
                className="h-4 w-4 accent-[#0B6E63]"
              />
              <span>فتح شريط جديد (الاحتياطي: {medication.reserveStrips} شريط)</span>
            </label>

            <div className="flex items-center justify-between gap-2">
              <div className="text-xs">
                <span className="block text-slate-400">المتبقي في الشريط بعد الجرعة:</span>
                <strong className="text-sm font-extrabold text-[#0B6E63] dark:text-[#2DD4BF]">
                  {customRemaining ? remainingInput || 0 : autoAfter} {medication.doseUnit} (من{' '}
                  {medication.pillsPerStrip})
                </strong>
              </div>
              <button
                type="button"
                onClick={() => setCustomRemaining((v) => !v)}
                className="rounded-xl bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-white/10"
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
                className="tabular-nums mt-2.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold dark:border-white/10 dark:bg-slate-900"
              />
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-500">
              ملاحظة (اختياري)
            </label>
            <input
              type="text"
              placeholder="مثال: بعد الأكل"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-white/10 dark:bg-white/[0.04]"
            />
          </div>
        </div>

        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#0B6E63] py-3.5 text-sm font-extrabold text-white hover:bg-[#08554C] disabled:opacity-45"
          >
            <Check className="h-4 w-4" />
            <span>{saving ? 'جاري التسجيل...' : 'تأكيد تسجيل الجرعة'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl bg-slate-100 px-4 py-3.5 text-sm font-bold text-slate-600 dark:bg-white/[0.06] dark:text-slate-300"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}
