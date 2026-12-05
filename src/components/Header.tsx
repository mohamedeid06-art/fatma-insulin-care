import { Moon, RefreshCw, Sun, WifiOff } from 'lucide-react';
import { MemberAvatar } from './MemberAvatar';
import type { FamilyMember, ThemeMode } from '../types';

interface HeaderProps {
  patientName: string;
  activeMember: FamilyMember | null;
  theme: ThemeMode;
  isOffline: boolean;
  isSyncing: boolean;
  onToggleTheme: () => void;
  onOpenMemberPicker: () => void;
}

export function Header({
  patientName,
  activeMember,
  theme,
  isOffline,
  isSyncing,
  onToggleTheme,
  onOpenMemberPicker,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/60 bg-[#F4F5F7]/85 backdrop-blur-xl dark:border-white/[0.06] dark:bg-[#070B12]/85 lg:hidden">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-4">
        <div className="flex items-center gap-2.5">
          <img src="/icon.svg" alt="عافية" className="h-9 w-9 rounded-xl shadow-xs" />
          <div className="flex items-center gap-2">
            <span className="text-base font-extrabold tracking-tight text-[#0A1628] dark:text-white">
              عافية
            </span>
            <span className="text-xs font-medium text-slate-400">•</span>
            <span className="max-w-[110px] truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
              {patientName.split(' ')[0]}
            </span>
            {isOffline ? (
              <WifiOff className="h-3.5 w-3.5 text-amber-500" />
            ) : isSyncing ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#0B6E63] dark:text-[#2DD4BF]" />
            ) : (
              <span
                className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]"
                title="متزامن لحظياً"
              />
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenMemberPicker}
            className="flex items-center gap-1.5 rounded-full bg-white py-1 pl-2.5 pr-1 text-xs font-bold text-[#0A1628] shadow-xs ring-1 ring-slate-200/80 transition active:scale-95 dark:bg-[#0F1623] dark:text-slate-100 dark:ring-white/10"
          >
            {activeMember ? (
              <MemberAvatar id={activeMember.id} name={activeMember.name} size="xs" />
            ) : (
              <span className="h-6 w-6 rounded-full bg-slate-300" />
            )}
            <span className="max-w-[78px] truncate">
              {activeMember ? activeMember.name.split(' ')[0] : 'أنا'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-600 shadow-xs ring-1 ring-slate-200/80 transition active:scale-95 dark:bg-[#0F1623] dark:text-amber-300 dark:ring-white/10"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
