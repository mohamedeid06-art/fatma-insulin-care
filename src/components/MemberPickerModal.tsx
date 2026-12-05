import { Check, X } from 'lucide-react';
import { MemberAvatar } from './MemberAvatar';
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="animate-sheet-up w-full max-w-md rounded-t-[32px] bg-white p-5 shadow-2xl ring-1 ring-slate-200/70 dark:bg-[#0F1623] dark:ring-white/10 sm:rounded-[32px] sm:p-6">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 dark:bg-slate-700 sm:hidden" />

        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold text-[#0B6E63] dark:text-[#2DD4BF]">
              تحديد المستخدم
            </span>
            <h2 className="mt-0.5 text-lg font-extrabold text-[#0A1628] dark:text-white">
              مين بيستخدم الموبايل ده؟
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              عشان اسمك يتسجل أوتوماتيك مع كل جرعة بدون تسجيل دخول
            </p>
          </div>
          {canDismiss && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-slate-100 p-2 text-slate-400 hover:bg-slate-200 dark:bg-white/[0.06]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="space-y-2">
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
                className={`flex w-full items-center justify-between rounded-2xl p-3 text-right transition active:scale-[0.99] ${
                  selected
                    ? 'bg-[#0B6E63]/10 ring-1 ring-[#0B6E63]/35 dark:bg-[#14B8A6]/12 dark:ring-[#2DD4BF]/40'
                    : 'bg-slate-50/80 hover:bg-slate-100 dark:bg-white/[0.03] dark:hover:bg-white/[0.07]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <MemberAvatar id={member.id} name={member.name} size="md" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-[#0A1628] dark:text-white">
                        {member.name}
                      </span>
                      {member.isPatient && (
                        <span className="rounded-full bg-orange-500/12 px-2 py-0.5 text-[10px] font-bold text-[#EA580C] dark:text-[#FB923C]">
                          صاحبة العلاج
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400">{member.relation}</span>
                  </div>
                </div>
                {selected && (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B6E63] text-white dark:bg-[#14B8A6] dark:text-slate-950">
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
