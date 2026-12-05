import type { FamilyConfig, InjectionSiteOption } from '../types';

export const INJECTION_SITES: InjectionSiteOption[] = [
  { id: 'abdomen_right', label: 'البطن - يمين', area: 'البطن', side: 'يمين' },
  { id: 'abdomen_left', label: 'البطن - شمال', area: 'البطن', side: 'شمال' },
  { id: 'arm_right', label: 'الذراع - يمين', area: 'الذراع', side: 'يمين' },
  { id: 'arm_left', label: 'الذراع - شمال', area: 'الذراع', side: 'شمال' },
  { id: 'thigh_right', label: 'الفخذ - يمين', area: 'الفخذ', side: 'يمين' },
  { id: 'thigh_left', label: 'الفخذ - شمال', area: 'الفخذ', side: 'شمال' },
];

export const SITE_LABEL_MAP: Record<string, string> = Object.fromEntries(
  INJECTION_SITES.map((s) => [s.id, s.label])
);

export function createDefaultFamilyConfig(): FamilyConfig {
  const nowIso = new Date().toISOString();
  return {
    patientName: 'فاطمة إبراهيم',
    familyMembers: [
      { id: 'fatma', name: 'فاطمة إبراهيم', relation: 'ماما', isPatient: true },
      { id: 'samy', name: 'الحاج سامي', relation: 'بابا' },
      { id: 'mohamed', name: 'محمد سامي', relation: 'الابن' },
      { id: 'omar', name: 'عمر سامي', relation: 'الابن' },
      { id: 'jana', name: 'جنى سامي', relation: 'الابنة' },
    ],
    insulin: {
      name: 'نوفورابيد (NovoRapid)',
      penType: 'قلم فليكس بن 3 مل',
      penCapacityUnits: 300,
      unitsPerMl: 100,
      remainingUnits: 300,
      penOpenedAt: nowIso,
      expiryDays: 28,
      reservePens: 2,
      lowStockThresholdUnits: 60,
      cooldownMinutes: 180,
      slots: [
        {
          id: 'breakfast',
          label: 'قبل الفطار',
          time: '08:30',
          units: 20,
          enabled: true,
        },
        {
          id: 'lunch',
          label: 'قبل الغداء',
          time: '14:30',
          units: 16,
          enabled: true,
        },
      ],
    },
    updatedAt: nowIso,
  };
}
