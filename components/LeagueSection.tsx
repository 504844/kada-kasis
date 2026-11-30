import { ChevronDown, Pin } from 'lucide-react';
import { Game } from '../types';
import { GameRow } from './GameRow';

interface Props {
  league: string;
  games: Game[];
  favorites: Set<string>;
  pinned: boolean;
  collapsed: boolean;
  onTogglePin: () => void;
  onToggleCollapse: () => void;
}

export function LeagueSection({ league, games, favorites, pinned, collapsed, onTogglePin, onToggleCollapse }: Props) {
  const live = games.filter((g) => g.status === 'live').length;
  return (
    <section className="mt-3">
      <div className="flex items-center border-b border-white/5 bg-zinc-950">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={!collapsed}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-2 pl-4 text-left active:bg-white/5"
        >
          <ChevronDown className={`size-4 shrink-0 text-zinc-500 transition-transform ${collapsed ? '-rotate-90' : ''}`} />
          <span className="truncate text-[13px] font-semibold text-zinc-200">{league}</span>
          {live > 0 && <span className="shrink-0 text-xs font-medium text-red-400">{live} gyvai</span>}
          <span className="ml-auto shrink-0 pr-1 text-xs tabular-nums text-zinc-500">{games.length}</span>
        </button>
        <button
          type="button"
          onClick={onTogglePin}
          aria-pressed={pinned}
          aria-label={pinned ? `Atsegti ${league}` : `Prisegti ${league} viršuje`}
          className="grid size-11 shrink-0 place-items-center active:bg-white/5"
        >
          <Pin className={`size-4 ${pinned ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'}`} />
        </button>
      </div>
      {!collapsed && (
        <ul className="divide-y divide-white/5 bg-zinc-900/40">
          {games.map((g) => (
            <GameRow key={g.id} game={g} favorites={favorites} />
          ))}
        </ul>
      )}
    </section>
  );
}
