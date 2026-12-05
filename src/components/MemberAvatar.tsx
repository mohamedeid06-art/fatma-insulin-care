interface MemberAvatarProps {
  id: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const PALETTES = [
  'from-[#0B6E63] to-[#0D9488] text-white',
  'from-[#EA580C] to-[#F97316] text-white',
  'from-[#2563EB] to-[#3B82F6] text-white',
  'from-[#7C3AED] to-[#8B5CF6] text-white',
  'from-[#DB2777] to-[#EC4899] text-white',
  'from-[#0284C7] to-[#0EA5E9] text-white',
];

function hashIndex(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % PALETTES.length;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '؟';
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0]}${parts[1][0]}`;
}

export function MemberAvatar({ id, name, size = 'sm' }: MemberAvatarProps) {
  const sizeCls =
    size === 'xs'
      ? 'h-6 w-6 text-[10px]'
      : size === 'sm'
        ? 'h-8 w-8 text-xs'
        : size === 'md'
          ? 'h-10 w-10 text-sm'
          : 'h-12 w-12 text-base';

  const colorCls = PALETTES[hashIndex(id || name)];

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-bold shadow-xs ${sizeCls} ${colorCls}`}
    >
      {getInitials(name)}
    </span>
  );
}
