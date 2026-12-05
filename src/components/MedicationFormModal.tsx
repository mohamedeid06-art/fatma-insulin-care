import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { Medication, MedicationForm } from '../types';

interface MedicationFormModalProps {
  isOpen: boolean;
  initialMed: Medication | null;
  onClose: () => void;
  onSave: (
    payload: Omit<Medication, 'id' | 'createdAt' | 'updatedAt'> & {
      id?: string;
      createdAt?: string;
    }
  ) => Promise<void>;
}

const FORM_OPTIONS: { value: MedicationForm; label: string; unit: string }[] = [
  { value: 'tablet', label: 'أقراص / حبوب', unit: 'حبة' },
  { value: 'capsule', label: 'كبسولات', unit: 'كبسولة' },
  { value: 'syrup', label: 'شراب', unit: 'مل' },
  { value: 'drops', label: 'قطرة / نقط', unit: 'نقطة' },
  { value: 'other', label: 'أخرى', unit: 'جرعة' },
];

export function MedicationFormModal({
  isOpen,
  initialMed,
  onClose,
  onSave,
}: MedicationFormModalProps) {
  const [name, setName] = useState('');
  const [form, setForm] = useState<MedicationForm>('tablet');
  const [doseAmount, setDoseAmount] = useState('1');
  const [doseUnit, setDoseUnit] = useState('حبة');
  const [pillsPerStrip, setPillsPerStrip] = useState('10');
  const [remainingInStrip, setRemainingInStrip] = useState('10');
  const [reserveStrips, setReserveStrips] = useState('1');
  const [lowStockThreshold, setLowStockThreshold] = useState('3');
  const [scheduleTimes, setScheduleTimes] = useState<string[]>(['09:00']);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialMed) {
      setName(initialMed.name);
      setForm(initialMed.form);
      setDoseAmount(String(initialMed.doseAmount));
      setDoseUnit(initialMed.doseUnit);
      setPillsPerStrip(String(initialMed.pillsPerStrip));
      setRemainingInStrip(String(initialMed.remainingInStrip));
      setReserveStrips(String(initialMed.reserveStrips));
      setLowStockThreshold(String(initialMed.lowStockThreshold));
      setScheduleTimes(initialMed.scheduleTimes.length > 0 ? initialMed.scheduleTimes : ['09:00']);
      setNotes(initialMed.notes);
    } else {
      setName('');
      setForm('tablet');
      setDoseAmount('1');
      setDoseUnit('حبة');
      setPillsPerStrip('10');
      setRemainingInStrip('10');
      setReserveStrips('1');
      setLowStockThreshold('3');
      setScheduleTimes(['09:00']);
      setNotes('');
    }
  }, [isOpen, initialMed]);

  if (!isOpen) return null;

  const valid = name.trim().length > 0 && scheduleTimes.length > 0;

  const handleSave = async () => {
    if (!valid) return;
    setSaving(true);
    try {
      await onSave({
        id: initialMed?.id,
        createdAt: initialMed?.createdAt,
        name: name.trim(),
        form,
        doseAmount: Math.max(0.5, Number(doseAmount) || 1),
        doseUnit: doseUnit.trim() || 'حبة',
        pillsPerStrip: Math.max(1, Math.round(Number(pillsPerStrip) || 10)),
        remainingInStrip: Math.max(0, Number(remainingInStrip) || 0),
        reserveStrips: Math.max(0, Math.round(Number(reserveStrips) || 0)),
        lowStockThreshold: Math.max(0, Number(lowStockThreshold) || 2),
        scheduleTimes: scheduleTimes.filter(Boolean),
        notes: notes.trim(),
        active: initialMed ? initialMed.active : true,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-2 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#131E29]">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {initialMed ? 'تعديل الدواء' : 'إضافة دواء جديد'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
              اسم الدواء
            </label>
            <input
              type="text"
              placeholder="مثال: جلوكوفاج 1000 أو كونكور 5"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-[#0D7C73] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                النوع
              </label>
              <select
                value={form}
                onChange={(e) => {
                  const next = e.target.value as MedicationForm;
                  setForm(next);
                  const found = FORM_OPTIONS.find((f) => f.value === next);
                  if (found) setDoseUnit(found.unit);
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {FORM_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  الجرعة
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={doseAmount}
                  onChange={(e) => setDoseAmount(e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2.5 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                  الوحدة
                </label>
                <input
                  type="text"
                  value={doseUnit}
                  onChange={(e) => setDoseUnit(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2.5 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                في الشريط الكامل
              </label>
              <input
                type="number"
                min={1}
                value={pillsPerStrip}
                onChange={(e) => setPillsPerStrip(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                المتبقي حالياً
              </label>
              <input
                type="number"
                min={0}
                value={remainingInStrip}
                onChange={(e) => setRemainingInStrip(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
                شرائط احتياطي
              </label>
              <input
                type="number"
                min={0}
                value={reserveStrips}
                onChange={(e) => setReserveStrips(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                مواعيد الجرعات اليومية
              </label>
              <button
                type="button"
                onClick={() => setScheduleTimes((t) => [...t, '21:00'])}
                className="inline-flex items-center gap-1 rounded-lg bg-[#0D7C73]/10 px-2 py-1 text-xs font-bold text-[#0D7C73] dark:text-[#2DD4BF]"
              >
                <Plus className="h-3.5 w-3.5" />
                إضافة ميعاد
              </button>
            </div>
            <div className="space-y-2">
              {scheduleTimes.map((time, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="time"
                    value={time}
                    onChange={(e) =>
                      setScheduleTimes((prev) =>
                        prev.map((item, i) => (i === idx ? e.target.value : item))
                      )
                    }
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  {scheduleTimes.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setScheduleTimes((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="rounded-xl p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
              تنبيه النقص لما يوصل لـ
            </label>
            <input
              type="number"
              min={0}
              value={lowStockThreshold}
              onChange={(e) => setLowStockThreshold(e.target.value)}
              className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-300">
              تعليمات الدكتور (اختياري)
            </label>
            <input
              type="text"
              placeholder="مثال: بعد العشاء بنصف ساعة"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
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
            {saving ? 'جاري الحفظ...' : initialMed ? 'حفظ التعديلات' : 'إضافة الدواء'}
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
