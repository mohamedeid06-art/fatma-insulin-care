import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { Header } from './components/Header';
import { HistoryTab } from './components/HistoryTab';
import { InsulinDoseModal } from './components/InsulinDoseModal';
import { InsulinHeroCard } from './components/InsulinHeroCard';
import { MedicationDoseModal } from './components/MedicationDoseModal';
import { MedicationFormModal } from './components/MedicationFormModal';
import { MedicationsTab } from './components/MedicationsTab';
import { MemberPickerModal } from './components/MemberPickerModal';
import { QuickGlucoseModal } from './components/QuickGlucoseModal';
import { SettingsTab } from './components/SettingsTab';
import { TodayMedicationsList } from './components/TodayMedicationsList';
import { useActiveMember } from './hooks/useActiveMember';
import { useTheme } from './hooks/useTheme';
import { createDefaultFamilyConfig } from './lib/defaults';
import { isFirebaseConfigured } from './lib/firebase';
import {
  calibratePenRemaining,
  deleteLogEntry,
  deleteMedication,
  ensureInitialConfig,
  logGlucoseReading,
  logInsulinDose,
  logMedicationDose,
  openNewInsulinPen,
  subscribeToConfig,
  subscribeToLogs,
  subscribeToMedications,
  updateFamilyConfig,
  upsertMedication,
} from './lib/firestoreService';
import { evaluateInsulinSlots, getLocalDateKey } from './lib/timeUtils';
import type { DoseLog, FamilyConfig, InsulinSlot, Medication, TabId } from './types';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [config, setConfig] = useState<FamilyConfig | null>(null);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [logs, setLogs] = useState<DoseLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(typeof navigator !== 'undefined' ? !navigator.onLine : false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState(() => new Date());

  // Modals
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [insulinModalSlot, setInsulinModalSlot] = useState<InsulinSlot | null | undefined>(undefined);
  const [glucoseModalOpen, setGlucoseModalOpen] = useState(false);
  const [medDoseTarget, setMedDoseTarget] = useState<{
    med: Medication;
    slotKey: string;
    timeStr: string;
  } | null>(null);
  const [medFormTarget, setMedFormTarget] = useState<Medication | null | undefined>(undefined);

  const members = config?.familyMembers ?? [];
  const { activeMember, needsInitialPick, selectMember } = useActiveMember(members);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    const timer = setInterval(() => setNowTick(new Date()), 30000);
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      clearInterval(timer);
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      setErrorMsg('بيانات ربط Firebase غير مكتملة في ملف البيئة.');
      return;
    }

    let cancelled = false;
    let unsubConfig = () => {};
    let unsubMeds = () => {};
    let unsubLogs = () => {};

    const init = async () => {
      try {
        await ensureInitialConfig();
      } catch (err) {
        if (!cancelled) {
          console.error(err);
          setConfig((prev) => prev ?? createDefaultFamilyConfig());
          setErrorMsg('تعذر الاتصال بقاعدة البيانات حالياً — تأكد من اتصال الإنترنت.');
        }
      }

      if (cancelled) return;

      unsubConfig = subscribeToConfig(
        (cfg, meta) => {
          setConfig(cfg ?? createDefaultFamilyConfig());
          setIsSyncing(meta.hasPendingWrites);
          setLoading(false);
          setErrorMsg(null);
        },
        (err) => {
          console.error(err);
          setLoading(false);
          setErrorMsg('حدث خطأ في مزامنة البيانات مع Firebase.');
        }
      );

      unsubMeds = subscribeToMedications(
        (meds, meta) => {
          setMedications(meds);
          setIsSyncing(meta.hasPendingWrites);
        },
        (err) => console.error(err)
      );

      unsubLogs = subscribeToLogs(
        200,
        (nextLogs, meta) => {
          setLogs(nextLogs);
          setIsSyncing(meta.hasPendingWrites);
        },
        (err) => console.error(err)
      );
    };

    init();

    return () => {
      cancelled = true;
      unsubConfig();
      unsubMeds();
      unsubLogs();
    };
  }, []);

  const todayKey = getLocalDateKey(nowTick);
  const todayLogs = useMemo(
    () => logs.filter((l) => l.dateKey === todayKey),
    [logs, todayKey]
  );

  const recentInsulinLogs = useMemo(
    () => logs.filter((l) => l.type === 'insulin'),
    [logs]
  );

  const evaluatedSlots = useMemo(() => {
    if (!config) return [];
    return evaluateInsulinSlots(config.insulin.slots, todayLogs, nowTick);
  }, [config, todayLogs, nowTick]);

  const lowStockBadgeCount = useMemo(() => {
    if (!config) return 0;
    let count = config.insulin.remainingUnits <= config.insulin.lowStockThresholdUnits ? 1 : 0;
    count += medications.filter(
      (m) => m.active && m.remainingInStrip <= m.lowStockThreshold
    ).length;
    return count;
  }, [config, medications]);

  const displayConfig = config ?? createDefaultFamilyConfig();

  if (loading) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center">
        <RefreshCw className="h-9 w-9 animate-spin text-[#0D7C73]" />
        <p className="text-base font-bold text-slate-700 dark:text-slate-200">
          جاري تحميل بيانات العلاج والمزامنة...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-dvh pb-24">
      <Header
        patientName={displayConfig.patientName}
        activeMember={activeMember}
        theme={theme}
        isOffline={isOffline}
        isSyncing={isSyncing}
        onToggleTheme={toggleTheme}
        onOpenMemberPicker={() => setMemberModalOpen(true)}
      />

      {toast && (
        <div className="no-print fixed inset-x-4 top-18 z-40 mx-auto flex max-w-md items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-xs font-bold text-white shadow-lg dark:bg-emerald-600">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 dark:text-white" />
          <span>{toast}</span>
        </div>
      )}

      <main className="mx-auto max-w-2xl space-y-4 px-3.5 py-4 sm:px-4">
        {errorMsg && (
          <div className="flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs font-bold text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {activeTab === 'today' && (
          <>
            <InsulinHeroCard
              config={displayConfig}
              evaluatedSlots={evaluatedSlots}
              lastInsulinLog={recentInsulinLogs[0]}
              onLogSlot={(slot) => setInsulinModalSlot(slot)}
              onLogExtraDose={() => setInsulinModalSlot(null)}
              onQuickGlucose={() => setGlucoseModalOpen(true)}
            />
            <TodayMedicationsList
              medications={medications}
              todayLogs={todayLogs}
              onTakeDose={(med, slotKey, timeStr) =>
                setMedDoseTarget({ med, slotKey, timeStr })
              }
              onAddMedication={() => setMedFormTarget(null)}
            />
          </>
        )}

        {activeTab === 'meds' && (
          <MedicationsTab
            config={displayConfig}
            medications={medications}
            activeMember={activeMember}
            onCalibratePen={async (newUnits, reservePens) => {
              await calibratePenRemaining(newUnits, reservePens);
              showToast('تم تحديث رصيد قلم النوفورابيد ومزامنته');
            }}
            onOpenNewPen={async (member) => {
              await openNewInsulinPen(member);
              showToast('تم فتح قلم نوفورابيد جديد (300 وحدة)');
            }}
            onAddMedication={() => setMedFormTarget(null)}
            onEditMedication={(med) => setMedFormTarget(med)}
            onDeleteMedication={async (med) => {
              await deleteMedication(med.id);
              showToast(`تم حذف ${med.name}`);
            }}
          />
        )}

        {activeTab === 'history' && (
          <HistoryTab
            config={displayConfig}
            medications={medications}
            logs={logs}
            onDeleteLog={async (log, restore) => {
              await deleteLogEntry(log, restore);
              showToast(restore ? 'تم حذف السجل وإرجاع الرصيد' : 'تم حذف السجل');
            }}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            config={displayConfig}
            onSaveConfig={async (next) => {
              await updateFamilyConfig(next);
              showToast('تم حفظ الإعدادات وتحديثها لكل الأجهزة');
            }}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onChange={setActiveTab}
        lowStockBadgeCount={lowStockBadgeCount}
      />

      {/* Modals */}
      <MemberPickerModal
        isOpen={memberModalOpen || needsInitialPick}
        members={members}
        activeMemberId={activeMember?.id ?? null}
        canDismiss={!needsInitialPick}
        onSelect={selectMember}
        onClose={() => setMemberModalOpen(false)}
      />

      <InsulinDoseModal
        isOpen={insulinModalSlot !== undefined}
        config={displayConfig}
        targetSlot={insulinModalSlot ?? null}
        activeMember={activeMember}
        todayLogs={todayLogs}
        recentInsulinLogs={recentInsulinLogs}
        onClose={() => setInsulinModalSlot(undefined)}
        onSubmit={async (payload) => {
          await logInsulinDose(payload);
          showToast(`تم تسجيل ${payload.units} وحدة نوفورابيد ومزامنتها مع العيلة`);
        }}
      />

      <QuickGlucoseModal
        isOpen={glucoseModalOpen}
        members={members}
        activeMember={activeMember}
        onClose={() => setGlucoseModalOpen(false)}
        onSubmit={async (val, givenBy, notes) => {
          await logGlucoseReading(val, givenBy, notes);
          showToast(`تم تسجيل قياس السكر (${val} mg/dL)`);
        }}
      />

      <MedicationDoseModal
        isOpen={Boolean(medDoseTarget)}
        medication={medDoseTarget?.med ?? null}
        slotKey={medDoseTarget?.slotKey ?? ''}
        timeStr={medDoseTarget?.timeStr ?? ''}
        members={members}
        activeMember={activeMember}
        onClose={() => setMedDoseTarget(null)}
        onSubmit={async (payload) => {
          await logMedicationDose(payload);
          showToast(`تم تسجيل جرعة ${payload.medication.name}`);
        }}
      />

      <MedicationFormModal
        isOpen={medFormTarget !== undefined}
        initialMed={medFormTarget ?? null}
        onClose={() => setMedFormTarget(undefined)}
        onSave={async (payload) => {
          await upsertMedication(payload);
          showToast(payload.id ? 'تم تحديث بيانات الدواء' : 'تمت إضافة الدواء بنجاح');
        }}
      />
    </div>
  );
}

export default App;
