import { History } from 'lucide-react';
import { MemberAvatar } from './MemberAvatar';
import { formatTimeArabic, formatTimeSince } from '../lib/timeUtils';
import type { DoseLog } from '../types';

interface FamilyActivityFeedProps {
  logs: DoseLog[];
  onViewAll: () => void;
}

export function FamilyActivityFeed({ logs, onViewAll }: FamilyActivityFeedProps) {
  const recent = logs.slice(0, 4);

  return (
    <section className="afia-card rounded-[28px] p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-[#0B6E63] dark:text-[#2DD4BF]" />
          <h3 className="text-sm font-extrabold text-[#0A1628] dark:text-slate-100">
            آخر تحديثات العيلة
          </h3>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-bold text-[#0B6E63] hover:underline dark:text-[#2DD4BF]"
        >
          عرض السجل
        </button>
      </div>

      {recent.length === 0 ? (
        <p className="mt-4 text-center text-xs text-slate-400">
          ستظهر هنا أحدث الجرعات والقياسات بمجرد تسجيلها
        </p>
      ) : (
        <div className="mt-3.5 space-y-2.5">
          {recent.map((log) => (
            <div
              key={log.id}
              className="flex items-center gap-3 rounded-2xl bg-slate-50/80 p-2.5 dark:bg-white/[0.03]"
            >
              <MemberAvatar id={log.givenById} name={log.givenByName} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[#0A1628] dark:text-slate-100">
                  {log.givenByName}{' '}
                  <span className="font-medium text-slate-500 dark:text-slate-400">
                    • {log.medicationName || 'نوفورابيد'} ({log.amount} {log.unit})
                  </span>
                </p>
                <span className="text-[11px] text-slate-400">
                  {formatTimeArabic(log.takenAt)} • {formatTimeSince(log.takenAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
