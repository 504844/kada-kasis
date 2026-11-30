import { useEffect, useRef } from 'react';
import { dateLabel } from '../lib/games';

interface Props {
  dates: string[];
  selected: string;
  onSelect: (key: string) => void;
  liveCount: number;
  liveOnly: boolean;
  onToggleLive: () => void;
}

export function DateStrip({ dates, selected, onSelect, liveCount, liveOnly, onToggleLive }: Props) {
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [selected]);

  return (
    <div className="no-scrollbar flex items-stretch gap-1.5 overflow-x-auto px-3" role="tablist" aria-label="Data">
      {liveCount > 0 && (
        <>
          <button
            type="button"
            role="tab"
            aria-selected={liveOnly}
            onClick={onToggleLive}
            className={`flex min-h-12 shrink-0 flex-col items-center justify-center rounded-xl px-3 ${
              liveOnly ? 'bg-red-500 text-white' : 'bg-red-500/10 text-red-400 active:bg-red-500/20'
            }`}
          >
            <span className="flex items-center gap-1 text-sm font-semibold">
              <span className={`size-1.5 rounded-full ${liveOnly ? 'bg-white' : 'bg-red-500'}`} />
              Gyvai
            </span>
            <span className="text-[11px] tabular-nums opacity-80">{liveCount}</span>
          </button>
          <span aria-hidden className="mx-1 my-2 w-px shrink-0 bg-white/10" />
        </>
      )}
      {dates.map((key) => {
        const on = !liveOnly && key === selected;
        const { top, bottom } = dateLabel(key);
        return (
          <button
            key={key}
            ref={key === selected ? selectedRef : undefined}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onSelect(key)}
            className={`flex min-h-12 min-w-14 shrink-0 flex-col items-center justify-center rounded-xl px-2.5 ${
              on ? 'bg-white text-zinc-950' : 'text-zinc-400 active:bg-white/5'
            }`}
          >
            <span className="text-sm font-semibold">{top}</span>
            <span className={`text-[11px] tabular-nums ${on ? 'text-zinc-600' : 'text-zinc-500'}`}>{bottom}</span>
          </button>
        );
      })}
    </div>
  );
}
