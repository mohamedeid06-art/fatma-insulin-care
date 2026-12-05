import { useEffect, useState } from 'react';
import type { FamilyMember } from '../types';

const ACTIVE_MEMBER_KEY = 'fatma_care_active_member_id';

export function useActiveMember(members: FamilyMember[]) {
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(ACTIVE_MEMBER_KEY);
    } catch {
      return null;
    }
  });

  const activeMember =
    members.find((m) => m.id === selectedId) ?? members[0] ?? null;

  const needsInitialPick =
    members.length > 0 && (!selectedId || !members.some((m) => m.id === selectedId));

  useEffect(() => {
    if (selectedId && members.length > 0 && !members.some((m) => m.id === selectedId)) {
      setSelectedId(members[0].id);
    }
  }, [members, selectedId]);

  const selectMember = (memberId: string) => {
    setSelectedId(memberId);
    try {
      localStorage.setItem(ACTIVE_MEMBER_KEY, memberId);
    } catch {
      // ignore
    }
  };

  return { activeMember, needsInitialPick, selectMember };
}
