import { CalendarCheck2, History, Pill, Settings } from 'lucide-react';
import type { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
  lowStockBadgeCount: number;
}

const TABS: { id: TabId; label: string; icon: typeof CalendarCheck2 }[] = [
  { id: 'today', label: 'اليوم', icon: CalendarCheck2 },
  { id: 'meds', label: 'الأقلام والأدوية', icon: Pill },
  { id: 'history', label: 'السجل والتقارير', icon: History },
  { id: 'settings', label: 'الإعدادات', icon: Settings },
];

export function BottomNav({ activeTab, onChange, lowStockBadgeCount }: BottomNavProps) {
  return (
    <nav className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg dark:border-slate-800 dark:bg-[#0B131A]/90">
      <div className="mx-auto grid max-w-2xl grid-cols-4 gap-1 px-2 py-1.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-[#0D7C73]/12 text-[#0D7C73] dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]'
                  : 'text-slate-500 hover:bg-slate-100/80 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {tab.id === 'meds' && lowStockBadgeCount > 0 && (
                  <span className="absolute -left-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {lowStockBadgeCount}
                  </span>
                )}
              </div>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
