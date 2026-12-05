import type {
  DoseLog,
  EvaluatedSlot,
  FamilyConfig,
  InsulinSlot,
  Medication,
  SlotState,
} from '../types';

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return getLocalDateKey(dt);
}

export function formatTimeArabic(isoOrTime: string): string {
  if (/^\d{2}:\d{2}$/.test(isoOrTime)) {
    const [h, m] = isoOrTime.split(':').map(Number);
    const dt = new Date();
    dt.setHours(h, m, 0, 0);
    return dt.toLocaleTimeString('ar-EG', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }
  const dt = new Date(isoOrTime);
  if (Number.isNaN(dt.getTime())) return isoOrTime;
  return dt.toLocaleTimeString('ar-EG', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDateArabic(dateKey: string): string {
  const todayKey = getLocalDateKey();
  const yesterdayKey = shiftDateKey(todayKey, -1);
  if (dateKey === todayKey) return 'اليوم';
  if (dateKey === yesterdayKey) return 'أمس';
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function formatRelativeMinutes(minutesDiff: number): string {
  const abs = Math.abs(Math.round(minutesDiff));
  if (abs < 1) return 'الآن';
  if (abs < 60) {
    if (abs === 1) return 'دقيقة واحدة';
    if (abs === 2) return 'دقيقتين';
    if (abs <= 10) return `${abs} دقائق`;
    return `${abs} دقيقة`;
  }
  const hrs = Math.floor(abs / 60);
  const mins = abs % 60;
  const hrsText =
    hrs === 1 ? 'ساعة' : hrs === 2 ? 'ساعتين' : hrs <= 10 ? `${hrs} ساعات` : `${hrs} ساعة`;
  if (mins === 0) return hrsText;
  return `${hrsText} و ${mins} دقيقة`;
}

export function formatTimeSince(isoString: string, now: Date = new Date()): string {
  const then = new Date(isoString);
  const diffMs = now.getTime() - then.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'منذ لحظات';
  return `منذ ${formatRelativeMinutes(mins)}`;
}

export function parseSlotMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function evaluateInsulinSlots(
  slots: InsulinSlot[],
  todayLogs: DoseLog[],
  now: Date = new Date()
): EvaluatedSlot[] {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  return slots
    .filter((s) => s.enabled)
    .map((slot) => {
      const slotLog = todayLogs.find(
        (l) => l.type === 'insulin' && l.slotId === slot.id
      );
      const targetMinutes = parseSlotMinutes(slot.time);
      const minutesDelta = targetMinutes - nowMinutes;

      let state: SlotState = 'upcoming';
      if (slotLog) {
        state = 'taken';
      } else if (minutesDelta < -30) {
        state = 'overdue';
      } else if (minutesDelta <= 45) {
        state = 'due_now';
      } else {
        state = 'upcoming';
      }

      return {
        slot,
        state,
        log: slotLog,
        minutesDelta,
      };
    });
}

export interface DoubleDoseCheck {
  hasWarning: boolean;
  sameSlotAlreadyTaken: boolean;
  recentDoseLog?: DoseLog;
  minutesSinceLastDose?: number;
  reason?: string;
}

export function checkInsulinDoubleDose(
  slotId: string | undefined,
  todayLogs: DoseLog[],
  recentInsulinLogs: DoseLog[],
  cooldownMinutes: number,
  now: Date = new Date()
): DoubleDoseCheck {
  const sameSlotLog = slotId
    ? todayLogs.find((l) => l.type === 'insulin' && l.slotId === slotId)
    : undefined;

  const sortedRecent = [...recentInsulinLogs]
    .filter((l) => l.type === 'insulin')
    .sort((a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime());

  const latest = sortedRecent[0];
  let recentDoseLog: DoseLog | undefined;
  let minutesSinceLastDose: number | undefined;

  if (latest) {
    const diffMins = (now.getTime() - new Date(latest.takenAt).getTime()) / 60000;
    if (diffMins >= 0 && diffMins < cooldownMinutes) {
      recentDoseLog = latest;
      minutesSinceLastDose = Math.round(diffMins);
    }
  }

  if (sameSlotLog) {
    return {
      hasWarning: true,
      sameSlotAlreadyTaken: true,
      recentDoseLog: sameSlotLog,
      minutesSinceLastDose: Math.round(
        (now.getTime() - new Date(sameSlotLog.takenAt).getTime()) / 60000
      ),
      reason: `تم تسجيل هذه الجرعة بالفعل اليوم الساعة ${formatTimeArabic(
        sameSlotLog.takenAt
      )} بواسطة ${sameSlotLog.givenByName} (${sameSlotLog.amount} وحدة).`,
    };
  }

  if (recentDoseLog && minutesSinceLastDose !== undefined) {
    return {
      hasWarning: true,
      sameSlotAlreadyTaken: false,
      recentDoseLog,
      minutesSinceLastDose,
      reason: `تم إعطاء جرعة نوفورابيد ${formatTimeSince(
        recentDoseLog.takenAt,
        now
      )} (${recentDoseLog.amount} وحدة بواسطة ${
        recentDoseLog.givenByName
      }). إعطاء جرعة سريعة متقاربة قد يسبب هبوط سكر حاد!`,
    };
  }

  return {
    hasWarning: false,
    sameSlotAlreadyTaken: false,
  };
}

export function unitsToMl(units: number, unitsPerMl = 100): number {
  return Math.round((units / unitsPerMl) * 100) / 100;
}

export function formatMl(units: number, unitsPerMl = 100): string {
  const ml = units / unitsPerMl;
  return ml.toFixed(2).replace(/\.?0+$/, '');
}

export function getPenExpiryInfo(penOpenedAt: string, expiryDays = 28, now: Date = new Date()) {
  const opened = new Date(penOpenedAt);
  const diffDays = Math.max(0, Math.floor((now.getTime() - opened.getTime()) / 86400000));
  const daysRemaining = expiryDays - diffDays;
  const isExpired = daysRemaining <= 0;
  const isExpiringSoon = daysRemaining > 0 && daysRemaining <= 4;
  return {
    daysUsed: diffDays,
    daysRemaining: Math.max(0, daysRemaining),
    isExpired,
    isExpiringSoon,
  };
}

export function getEstimatedPenDaysLeft(config: FamilyConfig): number {
  const dailyTotal = config.insulin.slots
    .filter((s) => s.enabled)
    .reduce((acc, s) => acc + s.units, 0);
  if (dailyTotal <= 0) return 0;
  return Math.floor(config.insulin.remainingUnits / dailyTotal);
}

export function getMedicationSlotStatus(
  med: Medication,
  timeStr: string,
  todayLogs: DoseLog[],
  now: Date = new Date()
) {
  const slotKey = `${med.id}__${timeStr}`;
  const log = todayLogs.find(
    (l) => l.type === 'medication' && l.medicationId === med.id && l.slotId === slotKey
  );
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const targetMinutes = parseSlotMinutes(timeStr);
  const minutesDelta = targetMinutes - nowMinutes;

  let state: SlotState = 'upcoming';
  if (log) state = 'taken';
  else if (minutesDelta < -30) state = 'overdue';
  else if (minutesDelta <= 45) state = 'due_now';

  return { slotKey, log, state, minutesDelta };
}

export function buildWhatsappSummary(
  config: FamilyConfig,
  dateKey: string,
  dayLogs: DoseLog[],
  meds: Medication[]
): string {
  const lines: string[] = [];
  lines.push(`📋 *متابعة علاج ${config.patientName}* — ${formatDateArabic(dateKey)} (${dateKey})`);
  lines.push('');

  const insulinLogs = dayLogs.filter((l) => l.type === 'insulin');
  lines.push(`💉 *أنسولين ${config.insulin.name}:*`);
  for (const slot of config.insulin.slots.filter((s) => s.enabled)) {
    const match = insulinLogs.find((l) => l.slotId === slot.id);
    if (match) {
      lines.push(
        `✅ ${slot.label}: ${match.amount} وحدة — الساعة ${formatTimeArabic(
          match.takenAt
        )} (بواسطة ${match.givenByName})`
      );
    } else {
      lines.push(`⏳ ${slot.label} (${slot.units} وحدة): لم تُسجل بعد`);
    }
  }
  lines.push(
    `🖊️ المتبقي في القلم: ${config.insulin.remainingUnits} وحدة (${formatMl(
      config.insulin.remainingUnits,
      config.insulin.unitsPerMl
    )} مل)`
  );

  const glucoseLogs = dayLogs.filter(
    (l) => l.type === 'glucose' || (l.bloodGlucose && l.bloodGlucose > 0)
  );
  if (glucoseLogs.length > 0) {
    lines.push('');
    lines.push('🩸 *قياسات السكر اليوم:*');
    for (const gl of glucoseLogs) {
      const val = gl.type === 'glucose' ? gl.amount : gl.bloodGlucose;
      lines.push(`• ${val} mg/dL — الساعة ${formatTimeArabic(gl.takenAt)} (${gl.givenByName})`);
    }
  }

  const activeMeds = meds.filter((m) => m.active);
  if (activeMeds.length > 0) {
    lines.push('');
    lines.push('💊 *باقي العلاج اليوم:*');
    for (const m of activeMeds) {
      const medLogs = dayLogs.filter((l) => l.type === 'medication' && l.medicationId === m.id);
      lines.push(
        `• ${m.name}: ${medLogs.length}/${m.scheduleTimes.length} جرعات (متبقي في الشريط: ${m.remainingInStrip} ${m.doseUnit})`
      );
    }
  }

  return lines.join('\n');
}
