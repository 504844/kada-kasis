interface Chip {
  id: string;
  label: string;
  count?: number;
  accent?: boolean;
}

interface Props {
  chips: Chip[];
  active: string;
  onSelect: (id: string) => void;
  variant: 'tabs' | 'pills';
  label: string;
}

export function ChipRow({ chips, active, onSelect, variant, label }: Props) {
  return (
    <div role="tablist" aria-label={label} className="no-scrollbar flex gap-2 overflow-x-auto px-4">
      {chips.map((c) => {
        const on = c.id === active;
        const base =
          variant === 'tabs'
            ? `min-h-10 rounded-full px-4 text-sm font-semibold ${on ? 'bg-white text-zinc-950' : 'bg-zinc-800/70 text-zinc-300 active:bg-zinc-700'}`
            : `min-h-9 rounded-full border px-3.5 text-[13px] font-medium ${
                on ? 'border-white/80 bg-white/10 text-white' : 'border-white/10 text-zinc-400 active:bg-white/5'
              }`;
        return (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onSelect(c.id)}
            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap ${base}`}
          >
            {c.accent && <span className="size-1.5 rounded-full bg-red-500" />}
            {c.label}
            {c.count !== undefined && (
              <span className={`tabular-nums ${on ? (variant === 'tabs' ? 'text-zinc-500' : 'text-zinc-300') : 'text-zinc-500'}`}>
                {c.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
