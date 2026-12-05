export type ThemeMode = 'light' | 'dark';

export type TabId = 'today' | 'meds' | 'history' | 'settings';

export type InjectionSiteId =
  | 'abdomen_right'
  | 'abdomen_left'
  | 'arm_right'
  | 'arm_left'
  | 'thigh_right'
  | 'thigh_left';

export interface InjectionSiteOption {
  id: InjectionSiteId;
  label: string;
  area: string;
  side: 'يمين' | 'شمال';
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  isPatient?: boolean;
}

export interface InsulinSlot {
  id: string;
  label: string; // e.g. 'قبل الفطار', 'قبل الغداء'
  time: string; // 'HH:mm', e.g. '08:30'
  units: number;
  enabled: boolean;
}

export interface InsulinConfig {
  name: string; // 'نوفورابيد (NovoRapid)'
  penType: string; // 'قلم فليكس بن'
  penCapacityUnits: number; // 300
  unitsPerMl: number; // 100
  remainingUnits: number; // 0..300
  penOpenedAt: string; // ISO string
  expiryDays: number; // 28
  reservePens: number;
  lowStockThresholdUnits: number; // 60
  cooldownMinutes: number; // 180 (3 hours double-dose guard)
  slots: InsulinSlot[];
}

export interface FamilyConfig {
  patientName: string;
  familyMembers: FamilyMember[];
  insulin: InsulinConfig;
  updatedAt: string;
}

export type MedicationForm = 'tablet' | 'capsule' | 'syrup' | 'drops' | 'other';

export interface Medication {
  id: string;
  name: string;
  form: MedicationForm;
  doseAmount: number;
  doseUnit: string; // 'حبة', 'كبسولة', 'مل'
  pillsPerStrip: number;
  remainingInStrip: number;
  reserveStrips: number;
  lowStockThreshold: number;
  scheduleTimes: string[]; // ['09:00', '21:00']
  notes: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type LogType = 'insulin' | 'medication' | 'glucose' | 'pen_change';

export interface DoseLog {
  id: string;
  type: LogType;
  dateKey: string; // Local YYYY-MM-DD
  takenAt: string; // ISO timestamp
  givenById: string;
  givenByName: string;
  slotId?: string;
  slotLabel?: string;
  medicationId?: string;
  medicationName?: string;
  amount: number;
  unit: string;
  remainingAfter?: number;
  remainingMlAfter?: number;
  injectionSite?: InjectionSiteId;
  bloodGlucose?: number;
  notes?: string;
  wasDoubleDoseOverride?: boolean;
  createdAt: string;
}

export type SlotState = 'taken' | 'due_now' | 'overdue' | 'upcoming';

export interface EvaluatedSlot {
  slot: InsulinSlot;
  state: SlotState;
  log?: DoseLog;
  minutesDelta: number; // negative = overdue by abs(delta), positive = in delta minutes
}
