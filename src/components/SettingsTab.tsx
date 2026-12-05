import { useEffect, useState } from 'react';
import {
  Check,
  Download,
  Plus,
  Share2,
  Smartphone,
  Syringe,
  Trash2,
  Users,
} from 'lucide-react';
import { MemberAvatar } from './MemberAvatar';
import { usePwaInstall } from '../hooks/usePwaInstall';
import type { FamilyConfig, FamilyMember, InsulinSlot } from '../types';

interface SettingsTabProps {
  config: FamilyConfig;
  onSaveConfig: (nextConfig: FamilyConfig) => Promise<void>;
}

export function SettingsTab({ config, onSaveConfig }: SettingsTabProps) {
  const [patientName, setPatientName] = useState(config.patientName);
  const [slots, setSlots] = useState<InsulinSlot[]>(config.insulin.slots);
  const [members, setMembers] = useState<FamilyMember[]>(config.familyMembers);
  const [cooldownMinutes, setCooldownMinutes] = useState(String(config.insulin.cooldownMinutes));
  const [lowThreshold, setLowThreshold] = useState(String(config.insulin.lowStockThresholdUnits));
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const { canPromptInstall, isInstalled, isIos, promptInstall } = usePwaInstall();

  useEffect(() => {
    setPatientName(config.patientName);
    setSlots(config.insulin.slots);
    setMembers(config.familyMembers);
    setCooldownMinutes(String(config.insulin.cooldownMinutes));
    setLowThreshold(String(config.insulin.lowStockThresholdUnits));
  }, [config]);

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const cleanedMembers = members
        .map((m) => ({
          ...m,
          name: m.name.trim(),
          relation: m.relation.trim() || 'فرد من العيلة',
        }))
        .filter((m) => m.name.length > 0);

      await onSaveConfig({
        ...config,
        patientName: patientName.trim() || 'فاطمة إبراهيم',
        familyMembers: cleanedMembers.length > 0 ? cleanedMembers : config.familyMembers,
        insulin: {
          ...config.insulin,
          cooldownMinutes: Math.max(30, Math.min(720, Number(cooldownMinutes) || 180)),
          lowStockThresholdUnits: Math.max(10, Math.min(200, Number(lowThreshold) || 60)),
          slots: slots.map((s) => ({
            ...s,
            label: s.label.trim() || 'جرعة',
            units: Math.max(1, Math.min(150, Number(s.units) || 10)),
          })),
        },
        updatedAt: new Date().toISOString(),
      });
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  const handleShareApp = async () => {
    const url = window.location.origin;
    const shareData = {
      title: `عافية — متابعة علاج ${config.patientName}`,
      text: `افتح تطبيق عافية لمتابعة جرعات ${config.patientName} وثبّته على الشاشة الرئيسية:`,
      url,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // fallback
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-6">
        {/* Install & Share */}
        <section className="afia-card rounded-[28px] p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0B6E63]/12 text-[#0B6E63] dark:text-[#2DD4BF]">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0A1628] dark:text-white">
                تثبيت «عافية» على موبايلات البيت
              </h3>
              <p className="text-xs text-slate-400">
                شارك اللينك مع كل العيلة وثبّتوه كأيقونة على الشاشة الرئيسية
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            {canPromptInstall && !isInstalled && (
              <button
                type="button"
                onClick={() => promptInstall()}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#0B6E63] px-4 py-3 text-xs font-extrabold text-white hover:bg-[#08554C]"
              >
                <Download className="h-4 w-4" />
                <span>تثبيت التطبيق الآن</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleShareApp}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-slate-100 px-4 py-3 text-xs font-extrabold text-[#0A1628] hover:bg-slate-200 dark:bg-white/[0.06] dark:text-white"
            >
              <Share2 className="h-4 w-4 text-[#0B6E63]" />
              <span>{copiedLink ? 'تم نسخ الرابط ✓' : 'مشاركة رابط التطبيق'}</span>
            </button>
          </div>

          {isIos && !isInstalled && (
            <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-white/[0.03] dark:text-slate-300">
              <strong>على آيفون (Safari):</strong> اضغط زر المشاركة <strong>(Share ↑)</strong> ثم{' '}
              <strong>«إضافة إلى الشاشة الرئيسية / Add to Home Screen»</strong>.
            </div>
          )}
        </section>

        {/* NovoRapid Slots */}
        <section className="afia-card rounded-[28px] p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500/12 text-[#EA580C] dark:text-[#FB923C]">
                <Syringe className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0A1628] dark:text-white">
                  جرعات {config.insulin.name}
                </h3>
                <p className="text-xs text-slate-400">تعديل الوحدات والمواعيد الثابتة</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                setSlots((prev) => [
                  ...prev,
                  {
                    id: `slot_${Date.now()}`,
                    label: 'قبل العشاء',
                    time: '20:30',
                    units: 12,
                    enabled: true,
                  },
                ])
              }
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 dark:bg-white/[0.06] dark:text-slate-200"
            >
              <Plus className="h-3.5 w-3.5" />
              جرعة
            </button>
          </div>

          <div className="space-y-2.5">
            {slots.map((slot, idx) => (
              <div
                key={slot.id}
                className="grid grid-cols-12 items-center gap-2 rounded-2xl bg-slate-50/80 p-3 ring-1 ring-slate-200/60 dark:bg-white/[0.03] dark:ring-white/[0.06]"
              >
                <div className="col-span-5">
                  <label className="mb-1 block text-[10px] font-bold text-slate-400">
                    الوجبة
                  </label>
                  <input
                    type="text"
                    value={slot.label}
                    onChange={(e) =>
                      setSlots((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, label: e.target.value } : s))
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold dark:border-white/10 dark:bg-slate-900"
                  />
                </div>
                <div className="col-span-3">
                  <label className="mb-1 block text-[10px] font-bold text-slate-400">
                    الوحدات
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={150}
                    value={slot.units}
                    onChange={(e) =>
                      setSlots((prev) =>
                        prev.map((s, i) =>
                          i === idx ? { ...s, units: Number(e.target.value) || 1 } : s
                        )
                      )
                    }
                    className="tabular-nums w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-extrabold text-[#EA580C] dark:border-white/10 dark:bg-slate-900"
                  />
                </div>
                <div className="col-span-3">
                  <label className="mb-1 block text-[10px] font-bold text-slate-400">
                    الميعاد
                  </label>
                  <input
                    type="time"
                    value={slot.time}
                    onChange={(e) =>
                      setSlots((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, time: e.target.value } : s))
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs font-bold dark:border-white/10 dark:bg-slate-900"
                  />
                </div>
                <div className="col-span-1 flex justify-end pt-4">
                  {slots.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setSlots((prev) => prev.filter((_, i) => i !== idx))}
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-500">
                  قفل التكرار (دقيقة)
                </label>
                <input
                  type="number"
                  min={30}
                  max={720}
                  value={cooldownMinutes}
                  onChange={(e) => setCooldownMinutes(e.target.value)}
                  className="tabular-nums w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold dark:border-white/10 dark:bg-white/[0.04]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-500">
                  تنبيه نقص القلم (وحدة)
                </label>
                <input
                  type="number"
                  min={10}
                  max={200}
                  value={lowThreshold}
                  onChange={(e) => setLowThreshold(e.target.value)}
                  className="tabular-nums w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold dark:border-white/10 dark:bg-white/[0.04]"
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Family Members & Save */}
      <div className="space-y-5 lg:col-span-6">
        <section className="afia-card rounded-[28px] p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0B6E63]/10 text-[#0B6E63] dark:text-[#2DD4BF]">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0A1628] dark:text-white">
                  أفراد العيلة
                </h3>
                <p className="text-xs text-slate-400">الأسماء الظاهرة عند تسجيل الجرعات</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                setMembers((prev) => [
                  ...prev,
                  { id: `m_${Date.now()}`, name: '', relation: 'فرد من العيلة' },
                ])
              }
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 dark:bg-white/[0.06] dark:text-slate-200"
            >
              <Plus className="h-3.5 w-3.5" />
              فرد جديد
            </button>
          </div>

          <div className="mb-4">
            <label className="mb-1 block text-xs font-bold text-slate-500">
              اسم صاحبة العلاج
            </label>
            <input
              type="text"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-extrabold text-[#0A1628] dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
            />
          </div>

          <div className="space-y-2.5">
            {members.map((m, idx) => (
              <div key={m.id} className="flex items-center gap-2">
                <MemberAvatar id={m.id} name={m.name || '؟'} size="sm" />
                <input
                  type="text"
                  placeholder="الاسم"
                  value={m.name}
                  onChange={(e) =>
                    setMembers((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item))
                    )
                  }
                  className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold dark:border-white/10 dark:bg-white/[0.04]"
                />
                <input
                  type="text"
                  placeholder="الصفة"
                  value={m.relation}
                  onChange={(e) =>
                    setMembers((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, relation: e.target.value } : item
                      )
                    )
                  }
                  className="w-24 rounded-2xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold dark:border-white/10 dark:bg-white/[0.04]"
                />
                {members.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setMembers((prev) => prev.filter((_, i) => i !== idx))}
                    className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        <button
          type="button"
          disabled={saving}
          onClick={handleSaveAll}
          className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0B6E63] px-5 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#08554C] active:scale-[0.99] disabled:opacity-50"
        >
          <Check className="h-5 w-5" />
          <span>
            {saving
              ? 'جاري الحفظ والمزامنة...'
              : savedToast
                ? 'تم الحفظ والمزامنة عند كل العيلة ✓'
                : 'حفظ جميع الإعدادات'}
          </span>
        </button>
      </div>
    </div>
  );
}
