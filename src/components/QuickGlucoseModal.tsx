import { useEffect, useState } from 'react';
import { Droplets, X } from 'lucide-react';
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
        ? { text: 'قراءة في النطاق الجيد', cls: 'text-emerald-600 dark:text-emerald-400' }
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:items-center">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#131E29]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
              <Droplets className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              تسجيل قياس السكر
            </h2>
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
              قراءة الجهاز (mg/dL)
            </label>
            <input
              type="number"
              min={20}
              max={700}
              autoFocus
              placeholder="مثال: 135"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="tabular-nums w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-center text-3xl font-bold text-slate-900 focus:border-[#0D7C73] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            {glucoseHint && (
              <p className={`mt-1.5 text-center text-xs font-bold ${glucoseHint.cls}`}>
                {glucoseHint.text}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
              مين اللي قاسه؟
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

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
              وقت القياس / ملاحظة (اختياري)
            </label>
            <input
              type="text"
              placeholder="مثال: صايم، أو بعد الأكل بساعتين"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#0D7C73] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            disabled={!valid || saving}
            onClick={handleSave}
            className="flex-1 rounded-2xl bg-[#0D7C73] py-3 text-sm font-bold text-white hover:bg-[#095E57] disabled:opacity-45"
          >
            {saving ? 'جاري الحفظ...' : 'حفظ القياس'}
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
