import {
  deleteDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  db,
  getConfigDocRef,
  getLogDocRef,
  getLogsColRef,
  getMedicationDocRef,
  getMedicationsColRef,
} from './firebase';
import { createDefaultFamilyConfig } from './defaults';
import { getLocalDateKey, unitsToMl } from './timeUtils';
import type {
  DoseLog,
  FamilyConfig,
  FamilyMember,
  InjectionSiteId,
  Medication,
} from '../types';

export interface SyncStatusMeta {
  fromCache: boolean;
  hasPendingWrites: boolean;
}

function generateId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 12)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}_${Date.now()}_${rand}`;
}

export async function ensureInitialConfig(): Promise<void> {
  if (!db) throw new Error('Firebase is not configured');
  const configRef = getConfigDocRef(db);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(configRef);
    if (!snap.exists()) {
      tx.set(configRef, createDefaultFamilyConfig());
    }
  });
}

export function subscribeToConfig(
  onData: (config: FamilyConfig | null, meta: SyncStatusMeta) => void,
  onError: (err: Error) => void
): Unsubscribe {
  if (!db) return () => {};
  const ref = getConfigDocRef(db);
  return onSnapshot(
    ref,
    { includeMetadataChanges: true },
    (snap) => {
      const meta: SyncStatusMeta = {
        fromCache: snap.metadata.fromCache,
        hasPendingWrites: snap.metadata.hasPendingWrites,
      };
      onData(snap.exists() ? (snap.data() as FamilyConfig) : null, meta);
    },
    (err) => onError(err)
  );
}

export function subscribeToMedications(
  onData: (meds: Medication[], meta: SyncStatusMeta) => void,
  onError: (err: Error) => void
): Unsubscribe {
  if (!db) return () => {};
  const q = query(getMedicationsColRef(db), orderBy('name', 'asc'));
  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snap) => {
      const meds = snap.docs.map((d) => d.data() as Medication);
      onData(meds, {
        fromCache: snap.metadata.fromCache,
        hasPendingWrites: snap.metadata.hasPendingWrites,
      });
    },
    (err) => onError(err)
  );
}

export function subscribeToLogs(
  maxCount: number,
  onData: (logs: DoseLog[], meta: SyncStatusMeta) => void,
  onError: (err: Error) => void
): Unsubscribe {
  if (!db) return () => {};
  const q = query(getLogsColRef(db), orderBy('takenAt', 'desc'), limit(maxCount));
  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snap) => {
      const logs = snap.docs.map((d) => d.data() as DoseLog);
      onData(logs, {
        fromCache: snap.metadata.fromCache,
        hasPendingWrites: snap.metadata.hasPendingWrites,
      });
    },
    (err) => onError(err)
  );
}

export interface LogInsulinDoseInput {
  slotId?: string;
  slotLabel: string;
  units: number;
  givenBy: FamilyMember;
  takenAt?: Date;
  overrideRemainingUnits?: number;
  injectionSite?: InjectionSiteId;
  bloodGlucose?: number;
  notes?: string;
  wasDoubleDoseOverride?: boolean;
}

export async function logInsulinDose(input: LogInsulinDoseInput): Promise<DoseLog> {
  if (!db) throw new Error('Firebase is not configured');
  const database = db;
  const configRef = getConfigDocRef(database);
  const logId = generateId('ins');
  const logRef = getLogDocRef(database, logId);
  const takenDate = input.takenAt ?? new Date();
  const takenIso = takenDate.toISOString();
  const nowIso = new Date().toISOString();

  let createdLog!: DoseLog;

  await runTransaction(database, async (tx) => {
    const configSnap = await tx.get(configRef);
    const config: FamilyConfig = configSnap.exists()
      ? (configSnap.data() as FamilyConfig)
      : createDefaultFamilyConfig();

    const currentRemaining = config.insulin.remainingUnits;
    const computedAfter = Math.max(0, currentRemaining - input.units);
    const finalRemaining =
      typeof input.overrideRemainingUnits === 'number' &&
      !Number.isNaN(input.overrideRemainingUnits)
        ? Math.max(0, Math.min(config.insulin.penCapacityUnits, Math.round(input.overrideRemainingUnits)))
        : computedAfter;

    const remainingMlAfter = unitsToMl(finalRemaining, config.insulin.unitsPerMl);

    const updatedConfig: FamilyConfig = {
      ...config,
      insulin: {
        ...config.insulin,
        remainingUnits: finalRemaining,
      },
      updatedAt: nowIso,
    };

    createdLog = {
      id: logId,
      type: 'insulin',
      dateKey: getLocalDateKey(takenDate),
      takenAt: takenIso,
      givenById: input.givenBy.id,
      givenByName: input.givenBy.name,
      slotLabel: input.slotLabel,
      medicationName: config.insulin.name,
      amount: input.units,
      unit: 'وحدة',
      remainingAfter: finalRemaining,
      remainingMlAfter,
      createdAt: nowIso,
      ...(input.slotId ? { slotId: input.slotId } : {}),
      ...(input.injectionSite ? { injectionSite: input.injectionSite } : {}),
      ...(typeof input.bloodGlucose === 'number' && input.bloodGlucose >= 20
        ? { bloodGlucose: Math.round(input.bloodGlucose) }
        : {}),
      ...(input.notes?.trim() ? { notes: input.notes.trim().slice(0, 350) } : {}),
      ...(input.wasDoubleDoseOverride ? { wasDoubleDoseOverride: true } : {}),
    };

    tx.set(configRef, updatedConfig);
    tx.set(logRef, createdLog);
  });

  return createdLog;
}

export interface LogMedicationDoseInput {
  medication: Medication;
  slotKey: string;
  slotLabel: string;
  givenBy: FamilyMember;
  amount: number;
  overrideRemainingInStrip?: number;
  openNewStrip?: boolean;
  takenAt?: Date;
  notes?: string;
}

export async function logMedicationDose(input: LogMedicationDoseInput): Promise<DoseLog> {
  if (!db) throw new Error('Firebase is not configured');
  const database = db;
  const medRef = getMedicationDocRef(database, input.medication.id);
  const logId = generateId('med');
  const logRef = getLogDocRef(database, logId);
  const takenDate = input.takenAt ?? new Date();
  const takenIso = takenDate.toISOString();
  const nowIso = new Date().toISOString();

  let createdLog!: DoseLog;

  await runTransaction(database, async (tx) => {
    const medSnap = await tx.get(medRef);
    const med: Medication = medSnap.exists()
      ? (medSnap.data() as Medication)
      : input.medication;

    let reserveStrips = med.reserveStrips;
    let baseRemaining = med.remainingInStrip;

    if (input.openNewStrip) {
      baseRemaining = med.pillsPerStrip;
      if (reserveStrips > 0) reserveStrips -= 1;
    }

    const computedAfter = Math.max(0, baseRemaining - input.amount);
    const finalRemaining =
      typeof input.overrideRemainingInStrip === 'number' &&
      !Number.isNaN(input.overrideRemainingInStrip)
        ? Math.max(0, Math.min(med.pillsPerStrip, input.overrideRemainingInStrip))
        : computedAfter;

    tx.update(medRef, {
      remainingInStrip: finalRemaining,
      reserveStrips,
      updatedAt: nowIso,
    });

    createdLog = {
      id: logId,
      type: 'medication',
      dateKey: getLocalDateKey(takenDate),
      takenAt: takenIso,
      givenById: input.givenBy.id,
      givenByName: input.givenBy.name,
      slotId: input.slotKey,
      slotLabel: input.slotLabel,
      medicationId: med.id,
      medicationName: med.name,
      amount: input.amount,
      unit: med.doseUnit,
      remainingAfter: finalRemaining,
      createdAt: nowIso,
      ...(input.notes?.trim() ? { notes: input.notes.trim().slice(0, 350) } : {}),
    };

    tx.set(logRef, createdLog);
  });

  return createdLog;
}

export async function openNewInsulinPen(givenBy: FamilyMember, notes?: string): Promise<void> {
  if (!db) throw new Error('Firebase is not configured');
  const database = db;
  const configRef = getConfigDocRef(database);
  const logId = generateId('pen');
  const logRef = getLogDocRef(database, logId);
  const nowDate = new Date();
  const nowIso = nowDate.toISOString();

  await runTransaction(database, async (tx) => {
    const configSnap = await tx.get(configRef);
    const config: FamilyConfig = configSnap.exists()
      ? (configSnap.data() as FamilyConfig)
      : createDefaultFamilyConfig();

    const capacity = config.insulin.penCapacityUnits;
    const reservePens = Math.max(0, config.insulin.reservePens - 1);

    tx.set(configRef, {
      ...config,
      insulin: {
        ...config.insulin,
        remainingUnits: capacity,
        penOpenedAt: nowIso,
        reservePens,
      },
      updatedAt: nowIso,
    });

    const penLog: DoseLog = {
      id: logId,
      type: 'pen_change',
      dateKey: getLocalDateKey(nowDate),
      takenAt: nowIso,
      givenById: givenBy.id,
      givenByName: givenBy.name,
      medicationName: config.insulin.name,
      amount: capacity,
      unit: 'وحدة',
      remainingAfter: capacity,
      remainingMlAfter: unitsToMl(capacity, config.insulin.unitsPerMl),
      notes: notes?.trim() || 'فتح قلم أنسولين جديد (300 وحدة / 3 مل)',
      createdAt: nowIso,
    };

    tx.set(logRef, penLog);
  });
}

export async function calibratePenRemaining(
  newUnits: number,
  reservePens?: number
): Promise<void> {
  if (!db) throw new Error('Firebase is not configured');
  const database = db;
  const configRef = getConfigDocRef(database);
  const nowIso = new Date().toISOString();

  await runTransaction(database, async (tx) => {
    const configSnap = await tx.get(configRef);
    if (!configSnap.exists()) return;
    const config = configSnap.data() as FamilyConfig;
    const clampedUnits = Math.max(
      0,
      Math.min(config.insulin.penCapacityUnits, Math.round(newUnits))
    );
    tx.set(configRef, {
      ...config,
      insulin: {
        ...config.insulin,
        remainingUnits: clampedUnits,
        ...(typeof reservePens === 'number'
          ? { reservePens: Math.max(0, Math.round(reservePens)) }
          : {}),
      },
      updatedAt: nowIso,
    });
  });
}

export async function logGlucoseReading(
  value: number,
  givenBy: FamilyMember,
  notes?: string
): Promise<void> {
  if (!db) throw new Error('Firebase is not configured');
  const logId = generateId('glu');
  const logRef = getLogDocRef(db, logId);
  const nowDate = new Date();
  const nowIso = nowDate.toISOString();

  const log: DoseLog = {
    id: logId,
    type: 'glucose',
    dateKey: getLocalDateKey(nowDate),
    takenAt: nowIso,
    givenById: givenBy.id,
    givenByName: givenBy.name,
    medicationName: 'قياس السكر',
    amount: Math.round(value),
    unit: 'mg/dL',
    bloodGlucose: Math.round(value),
    createdAt: nowIso,
    ...(notes?.trim() ? { notes: notes.trim().slice(0, 350) } : {}),
  };

  await setDoc(logRef, log);
}

export async function deleteLogEntry(log: DoseLog, restoreStock: boolean): Promise<void> {
  if (!db) throw new Error('Firebase is not configured');
  const database = db;
  const logRef = getLogDocRef(database, log.id);

  if (!restoreStock || (log.type !== 'insulin' && log.type !== 'medication')) {
    await deleteDoc(logRef);
    return;
  }

  await runTransaction(database, async (tx) => {
    if (log.type === 'insulin') {
      const configRef = getConfigDocRef(database);
      const configSnap = await tx.get(configRef);
      if (configSnap.exists()) {
        const config = configSnap.data() as FamilyConfig;
        const restored = Math.min(
          config.insulin.penCapacityUnits,
          config.insulin.remainingUnits + log.amount
        );
        tx.set(configRef, {
          ...config,
          insulin: {
            ...config.insulin,
            remainingUnits: restored,
          },
          updatedAt: new Date().toISOString(),
        });
      }
    } else if (log.type === 'medication' && log.medicationId) {
      const medRef = getMedicationDocRef(database, log.medicationId);
      const medSnap = await tx.get(medRef);
      if (medSnap.exists()) {
        const med = medSnap.data() as Medication;
        const restored = Math.min(med.pillsPerStrip, med.remainingInStrip + log.amount);
        tx.update(medRef, {
          remainingInStrip: restored,
          updatedAt: new Date().toISOString(),
        });
      }
    }
    tx.delete(logRef);
  });
}

export async function updateFamilyConfig(nextConfig: FamilyConfig): Promise<void> {
  if (!db) throw new Error('Firebase is not configured');
  const configRef = getConfigDocRef(db);
  await setDoc(configRef, {
    ...nextConfig,
    updatedAt: new Date().toISOString(),
  });
}

export async function upsertMedication(
  medInput: Omit<Medication, 'id' | 'createdAt' | 'updatedAt'> & {
    id?: string;
    createdAt?: string;
  }
): Promise<void> {
  if (!db) throw new Error('Firebase is not configured');
  const nowIso = new Date().toISOString();
  const id = medInput.id || generateId('drug');
  const medRef = getMedicationDocRef(db, id);

  const payload: Medication = {
    id,
    name: medInput.name.trim(),
    form: medInput.form,
    doseAmount: Number(medInput.doseAmount),
    doseUnit: medInput.doseUnit.trim(),
    pillsPerStrip: Math.max(1, Math.round(medInput.pillsPerStrip)),
    remainingInStrip: Math.max(0, Number(medInput.remainingInStrip)),
    reserveStrips: Math.max(0, Math.round(medInput.reserveStrips)),
    lowStockThreshold: Math.max(0, Number(medInput.lowStockThreshold)),
    scheduleTimes: medInput.scheduleTimes,
    notes: medInput.notes.trim(),
    active: medInput.active,
    createdAt: medInput.createdAt || nowIso,
    updatedAt: nowIso,
  };

  await setDoc(medRef, payload);
}

export async function deleteMedication(medId: string): Promise<void> {
  if (!db) throw new Error('Firebase is not configured');
  await deleteDoc(getMedicationDocRef(db, medId));
}
