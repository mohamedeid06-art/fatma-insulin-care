import { useEffect, useState } from 'react';
import { Droplets, X } from 'lucide-react';
import { MemberAvatar } from './MemberAvatar';
import type { FamilyMember } from '../types';

interface QuickGlucoseModalProps {
  isOpen: boolean;
  members: FamilyMember[];
  activeMember: FamilyMember | null;
  onClose: () => void;
  onSubmit: (value: number, givenBy: FamilyMember, notes?: string) => Promise<void>;
}

export function QuickGlucoseModal({
  isOpen,
  members,
  activeMember,
  onClose,
  onSubmit,
}: QuickGlucoseModalProps) {
  const [value, setValue] = useState('');
  const [notes, setNotes] = useState('');
  const [givenById, setGivenById] = useState(activeMember?.id || members[0]?.id || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setValue('');
      setNotes('');
      setGivenById(activeMember?.id || members[0]?.id || '');
    }
  }, [isOpen, activeMember?.id, members]);

  if (!isOpen) return null;

  const num = Number(value);
  const valid = !Number.isNaN(num) && num >= 20 && num <= 700;
  const selectedMember = members.find((m) => m.id === givenById) || activeMember || members[0];

  const glucoseHint = !valid
    ? null
    : num < 70
      ? { text: 'هبوط في السكر — انتبه فوراً!', cls: 'text-rose-600 dark:text-rose-400' }
      : num <= 180
        ? { text: 'قراءة ممتازة في النطاق الآمن', cls: 'text-emerald-600 dark:text-emerald-400' }
        : { text: 'مرتفع عن النطاق المعتاد', cls: 'text-amber-600 dark:text-amber-400' };

  const handleSave = async () => {
    if (!valid || !selectedMember) return;
    setSaving(true);
    try {
      await onSubmit(num, selectedMember, notes.trim() || undefined);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="animate-sheet-up w-full max-w-md rounded-t-[32px] bg-white p-5 shadow-2xl ring-1 ring-slate-200/70 dark:bg-[#0F1623] dark:ring-white/10 sm:rounded-[32px] sm:p-6">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 dark:bg-slate-700 sm:hidden" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/12 text-rose-600 dark:text-rose-400">
              <Droplets className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-extrabold text-[#0A1628] dark:text-white">
              تسجيل قياس السكر
            </h2>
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
              قراءة الجهاز (mg/dL)
            </label>
            <input
              type="number"
              min={20}
              max={700}
              autoFocus
              placeholder="135"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="tabular-nums w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-center text-4xl font-extrabold text-[#0A1628] focus:border-[#0B6E63] focus:bg-white focus:outline-none dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
            />
            {glucoseHint && (
              <p className={`mt-1.5 text-center text-xs font-extrabold ${glucoseHint.cls}`}>
                {glucoseHint.text}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-500">
              مين اللي قاسه؟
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

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-500">
              وقت القياس / ملاحظة (اختياري)
            </label>
            <input
              type="text"
              placeholder="مثال: صايم، أو بعد الغداء بساعتين"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0A1628] focus:border-[#0B6E63] focus:outline-none dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
            />
          </div>
        </div>

        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            disabled={!valid || saving}
            onClick={handleSave}
            className="flex-1 rounded-2xl bg-[#0B6E63] py-3.5 text-sm font-extrabold text-white hover:bg-[#08554C] disabled:opacity-45"
          >
            {saving ? 'جاري الحفظ...' : 'حفظ القياس'}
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
