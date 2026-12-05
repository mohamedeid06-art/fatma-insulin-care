import { CalendarCheck2, History, Moon, Pill, Settings, Sun, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { MemberAvatar } from './MemberAvatar';
import type { FamilyMember, TabId, ThemeMode } from '../types';

interface SidebarNavProps {
  patientName: string;
  activeTab: TabId;
  activeMember: FamilyMember | null;
  theme: ThemeMode;
  isOffline: boolean;
  isSyncing: boolean;
  lowStockBadgeCount: number;
  onChangeTab: (tab: TabId) => void;
  onToggleTheme: () => void;
  onOpenMemberPicker: () => void;
}

const NAV_ITEMS: { id: TabId; label: string; icon: typeof CalendarCheck2 }[] = [
  { id: 'today', label: 'الرئيسية', icon: CalendarCheck2 },
  { id: 'meds', label: 'القلم والأدوية', icon: Pill },
  { id: 'history', label: 'السجل والتحليل', icon: History },
  { id: 'settings', label: 'الإعدادات', icon: Settings },
];

export function SidebarNav({
  patientName,
  activeTab,
  activeMember,
  theme,
  isOffline,
  isSyncing,
  lowStockBadgeCount,
  onChangeTab,
  onToggleTheme,
  onOpenMemberPicker,
}: SidebarNavProps) {
  return (
    <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:right-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:justify-between lg:border-l lg:border-slate-200/70 lg:bg-white/80 lg:p-5 lg:backdrop-blur-xl dark:lg:border-white/[0.06] dark:lg:bg-[#0B111C]/85">
      <div>
        {/* Brand Emblem */}
        <div className="flex items-center gap-3 px-1">
          <img src="/icon.svg" alt="عافية" className="h-11 w-11 rounded-2xl shadow-sm" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight text-[#0A1628] dark:text-white">
                عافية
              </span>
              {isOffline ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  <WifiOff className="h-2.5 w-2.5" />
                  محلي
                </span>
              ) : isSyncing ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#0B6E63] dark:text-[#2DD4BF]" />
              ) : (
                <span
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300"
                  title="متزامن لحظياً مع كل أجهزة البيت"
                >
                  <Wifi className="h-2.5 w-2.5" />
                  مباشر
                </span>
              )}
            </div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              متابعة علاج {patientName}
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="mt-8 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-3 text-sm font-bold transition ${
                  active
                    ? 'bg-[#0B6E63] text-white shadow-sm dark:bg-[#14B8A6] dark:text-slate-950'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-[#0A1628] dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'meds' && lowStockBadgeCount > 0 && (
                  <span
                    className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold ${
                      active
                        ? 'bg-white text-[#0B6E63]'
                        : 'bg-rose-500 text-white'
                    }`}
                  >
                    {lowStockBadgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile + Theme */}
      <div className="space-y-2.5 border-t border-slate-200/70 pt-4 dark:border-white/[0.06]">
        <button
          type="button"
          onClick={onOpenMemberPicker}
          className="flex w-full items-center gap-3 rounded-2xl bg-slate-100/80 p-2.5 text-right transition hover:bg-slate-200/70 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
        >
          {activeMember ? (
            <MemberAvatar id={activeMember.id} name={activeMember.name} size="sm" />
          ) : (
            <span className="h-8 w-8 rounded-full bg-slate-300" />
          )}
          <div className="min-w-0 flex-1">
            <span className="block truncate text-xs font-extrabold text-[#0A1628] dark:text-slate-100">
              {activeMember ? activeMember.name : 'اختر اسمك'}
            </span>
            <span className="block text-[10px] text-slate-400">
              تبديل المستخدم على هذا الجهاز
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="flex w-full items-center justify-between rounded-2xl bg-slate-100/80 px-3.5 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-200/70 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08]"
        >
          <span>{theme === 'dark' ? 'الوضع الليلي' : 'الوضع النهاري'}</span>
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-slate-500" />
          )}
        </button>
      </div>
    </aside>
  );
}
