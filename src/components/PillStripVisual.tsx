interface PillStripVisualProps {
  total: number;
  remaining: number;
  low?: boolean;
}

export function PillStripVisual({ total, remaining, low = false }: PillStripVisualProps) {
  const safeTotal = Math.max(1, Math.min(20, Math.round(total)));
  const scaledRemaining =
    total > 20
      ? Math.round((remaining / Math.max(1, total)) * safeTotal)
      : Math.max(0, Math.min(safeTotal, Math.round(remaining)));

  const cells = Array.from({ length: safeTotal }, (_, i) => i < scaledRemaining);

  return (
    <div
      className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/90 px-2.5 py-1.5 dark:bg-white/[0.05]"
      aria-label={`متبقي ${remaining} من ${total}`}
    >
      {cells.map((hasPill, i) => (
        <span
          key={i}
          className={`h-2.5 w-2.5 rounded-full transition-all ${
            hasPill
              ? low
                ? 'bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.5)]'
                : 'bg-[#0B6E63] dark:bg-[#2DD4BF]'
              : 'border border-slate-300 bg-transparent dark:border-slate-700'
          }`}
        />
      ))}
    </div>
  );
}
