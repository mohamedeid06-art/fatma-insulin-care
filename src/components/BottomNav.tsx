import { CalendarCheck2, History, Pill, Settings } from 'lucide-react';
import type { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
  lowStockBadgeCount: number;
}

const TABS: { id: TabId; label: string; icon: typeof CalendarCheck2 }[] = [
  { id: 'today', label: 'الرئيسية', icon: CalendarCheck2 },
  { id: 'meds', label: 'القلم', icon: Pill },
  { id: 'history', label: 'السجل', icon: History },
  { id: 'settings', label: 'الإعدادات', icon: Settings },
];

export function BottomNav({ activeTab, onChange, lowStockBadgeCount }: BottomNavProps) {
  return (
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-3 z-30 px-4 pb-[env(safe-area-inset-bottom)] lg:hidden">
      <nav className="pointer-events-auto mx-auto grid max-w-md grid-cols-4 gap-1 rounded-full border border-slate-200/80 bg-white/85 p-1.5 shadow-[0_12px_36px_-10px_rgba(10,22,40,0.22)] backdrop-blur-2xl dark:border-white/[0.09] dark:bg-[#0F1623]/90 dark:shadow-[0_14px_40px_rgba(0,0,0,0.65)]">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-full py-2 text-[11px] font-bold transition-all ${
                active
                  ? 'bg-[#0B6E63] text-white shadow-sm dark:bg-[#14B8A6] dark:text-slate-950'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className="h-[18px] w-[18px]" />
                {tab.id === 'meds' && lowStockBadgeCount > 0 && (
                  <span className="absolute -left-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-extrabold text-white">
                    {lowStockBadgeCount}
                  </span>
                )}
              </div>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
