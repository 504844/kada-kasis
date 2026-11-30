import { useEffect, useMemo, useState } from 'react';
import { Search, Star, X } from 'lucide-react';
import { Game, Team } from '../types';
import { sortLeagues } from '../lib/games';
import { TeamLogo } from './TeamLogo';

interface Props {
  open: boolean;
  games: Game[];
  favorites: Set<string>;
  onToggle: (team: string) => void;
  onClose: () => void;
}

export function TeamPicker({ open, games, favorites, onToggle, onClose }: Props) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  // Every team in the feed, grouped by league.
  const groups = useMemo(() => {
    const byLeague = new Map<string, Map<string, Team>>();
    for (const g of games) {
      const m = byLeague.get(g.league) ?? new Map<string, Team>();
      for (const t of [g.homeTeam, g.awayTeam]) if (!m.has(t.name)) m.set(t.name, t);
      byLeague.set(g.league, m);
    }
    const q = query.trim().toLocaleLowerCase('lt');
    return sortLeagues([...byLeague.keys()])
      .map((league) => ({
        league,
        teams: [...byLeague.get(league)!.values()]
          .filter((t) => !q || t.name.toLocaleLowerCase('lt').includes(q))
          .sort((a, b) => a.name.localeCompare(b.name, 'lt')),
      }))
      .filter((g) => g.teams.length > 0);
  }, [games, query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-zinc-950" role="dialog" aria-modal="true" aria-label="Sekti komandas">
      <div className="pt-safe border-b border-white/10">
        <div className="flex h-12 items-center justify-between pl-4 pr-1">
          <h2 className="text-lg font-bold">Sekti komandas</h2>
          <button type="button" onClick={onClose} aria-label="Uždaryti" className="grid size-11 place-items-center rounded-full active:bg-white/5">
            <X className="size-6" />
          </button>
        </div>
        <label className="mx-4 mb-3 flex h-11 items-center gap-2 rounded-xl bg-zinc-800/80 px-3">
          <Search className="size-5 text-zinc-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ieškoti komandos"
            className="flex-1 bg-transparent text-base text-zinc-100 outline-none placeholder:text-zinc-500"
          />
        </label>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain pb-safe">
        {groups.length === 0 && <p className="px-6 py-16 text-center text-zinc-500">Nieko nerasta</p>}
        {groups.map(({ league, teams }) => (
          <section key={league}>
            <h3 className="sticky top-0 bg-zinc-950 px-4 pt-4 pb-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">
              {league}
            </h3>
            <ul className="divide-y divide-white/5">
              {teams.map((t) => {
                const on = favorites.has(t.name);
                return (
                  <li key={t.name}>
                    <button
                      type="button"
                      onClick={() => onToggle(t.name)}
                      aria-pressed={on}
                      className="flex min-h-13 w-full items-center gap-3 px-4 text-left active:bg-white/5"
                    >
                      <TeamLogo src={t.logo} name={t.name} />
                      <span className="flex-1 text-base text-zinc-100">{t.name}</span>
                      <Star className={`size-6 ${on ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'}`} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <div className="pb-safe border-t border-white/10 px-4 pt-3">
        <button type="button" onClick={onClose} className="min-h-12 w-full rounded-xl bg-white text-base font-semibold text-zinc-950 active:bg-zinc-200">
          Baigti
        </button>
      </div>
    </div>
  );
}
