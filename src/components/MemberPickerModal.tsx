import { Check, UserCheck, X } from 'lucide-react';
import type { FamilyMember } from '../types';

interface MemberPickerModalProps {
  isOpen: boolean;
  members: FamilyMember[];
  activeMemberId: string | null;
  canDismiss: boolean;
  onSelect: (memberId: string) => void;
  onClose: () => void;
}

export function MemberPickerModal({
  isOpen,
  members,
  activeMemberId,
  canDismiss,
  onSelect,
  onClose,
}: MemberPickerModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:items-center">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#131E29]">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0D7C73]/12 text-[#0D7C73] dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]">
              <UserCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                مين بيستخدم الموبايل ده؟
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                هنحفظ اسمك على جهازك عشان التسجيل يبقى بضغطة واحدة (ويمكن تغييره في أي وقت)
              </p>
            </div>
          </div>
          {canDismiss && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {members.map((member) => {
            const selected = member.id === activeMemberId;
            return (
              <button
                key={member.id}
                type="button"
                onClick={() => {
                  onSelect(member.id);
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-right transition active:scale-[0.99] ${
                  selected
                    ? 'border-[#0D7C73] bg-[#0D7C73]/10 dark:border-[#2DD4BF] dark:bg-[#2DD4BF]/10'
                    : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {member.name}
                    </span>
                    {member.isPatient && (
                      <span className="rounded-full bg-orange-500/15 px-2 py-0.5 text-[11px] font-semibold text-orange-700 dark:text-orange-300">
                        صاحبة العلاج
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {member.relation}
                  </span>
                </div>
                {selected && (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0D7C73] text-white dark:bg-[#2DD4BF] dark:text-slate-950">
                    <Check className="h-4 w-4" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
