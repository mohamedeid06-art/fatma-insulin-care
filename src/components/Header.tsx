import { Moon, Sun, UserCheck, Wifi, WifiOff, RefreshCw } from 'lucide-react';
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
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-lg dark:border-slate-800 dark:bg-[#0B131A]/85">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F9187] to-[#095E57] text-white shadow-sm">
            <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
              <path
                d="M16 4C16 4 9 12.2 9 17.5C9 21.6 12.1 25 16 25C19.9 25 23 21.6 23 17.5C23 12.2 16 4 16 4Z"
                fill="white"
                fillOpacity="0.95"
              />
              <path
                d="M16 14C14.9 12.7 13 12.9 12.2 14.2C11.4 15.4 12 17.2 16 20C20 17.2 20.6 15.4 19.8 14.2C19 12.9 17.1 12.7 16 14Z"
                fill="#F97316"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg">
                رعاية {patientName.split(' ')[0]}
              </h1>
              {isOffline ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                  <WifiOff className="h-3 w-3" />
                  محلي
                </span>
              ) : isSyncing ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/15 px-2 py-0.5 text-[11px] font-semibold text-teal-700 dark:text-teal-300">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  جاري المزامنة
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <Wifi className="h-3 w-3" />
                  متزامن
                </span>
              )}
            </div>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              متابعة الأنسولين والعلاج — {patientName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenMemberPicker}
            className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 active:scale-95 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
            title="تغيير المستخدم الحالي على هذا الجهاز"
          >
            <UserCheck className="h-4 w-4 text-[#0D7C73] dark:text-[#2DD4BF]" />
            <span className="max-w-[92px] truncate">
              {activeMember ? activeMember.name.split(' ')[0] : 'اختر اسمك'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'تفعيل الوضع النهاري' : 'تفعيل الوضع الليلي'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 active:scale-95 dark:border-slate-700 dark:bg-slate-800/80 dark:text-amber-300 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
