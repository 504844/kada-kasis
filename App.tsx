import { useCallback, useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useGameApi } from './hooks/useGameApi';
import { useLocalStorage } from './hooks/useLocalStorage';
import { DAY_LABELS, DAY_ORDER, dayKeyOf, involvesTeam, sortGames, sortLeagues } from './lib/games';
import { DayKey, Game } from './types';
import { ChipRow } from './components/ChipRow';
import { GameRow } from './components/GameRow';
import { FavoriteSheet } from './components/FavoriteSheet';

const ALL = 'all';

export default function App() {
  const { games, error, refreshing, refresh } = useGameApi();
  const [favorites, setFavorites] = useLocalStorage<string[]>('favorite_teams', []);
  const [league, setLeague] = useLocalStorage<string>('league_filter', ALL);
  const [pickedDay, setPickedDay] = useState<DayKey | null>(null);
  const [sheetGame, setSheetGame] = useState<Game | null>(null);

  const favSet = useMemo(() => new Set(favorites), [favorites]);
  const isFavorite = useCallback((t: string) => favSet.has(t), [favSet]);
  const toggleFavorite = useCallback(
    (t: string) => setFavorites((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t])),
    [setFavorites]
  );
  const closeSheet = useCallback(() => setSheetGame(null), []);

  // Bucket games by day once per data change.
  const byDay = useMemo(() => {
    const map = new Map<DayKey, Game[]>();
    const now = new Date();
    for (const g of games ?? []) {
      const k = dayKeyOf(g, now);
      map.set(k, [...(map.get(k) ?? []), g]);
    }
    return map;
  }, [games]);

  // Default to today; if today is empty, jump to the next day that has games.
  const day: DayKey = useMemo(() => {
    if (pickedDay) return pickedDay;
    if (byDay.get('today')?.length) return 'today';
    return (['tomorrow', 'later', 'yesterday', 'earlier'] as DayKey[]).find((d) => byDay.get(d)?.length) ?? 'today';
  }, [pickedDay, byDay]);

  const liveCount = byDay.get('today')?.filter((g) => g.status === 'live').length ?? 0;

  const dayChips = DAY_ORDER.filter((d) => d === 'today' || byDay.get(d)?.length).map((d) => ({
    id: d,
    label: DAY_LABELS[d],
    accent: d === 'today' && liveCount > 0,
  }));

  const dayGames = byDay.get(day) ?? [];

  const leagueChips = useMemo(() => {
    const counts = new Map<string, number>();
    for (const g of dayGames) counts.set(g.league, (counts.get(g.league) ?? 0) + 1);
    const names = sortLeagues([...counts.keys()]);
    if (league !== ALL && !counts.has(league)) names.unshift(league);
    return [
      { id: ALL, label: 'Visos', count: dayGames.length },
      ...names.map((n) => ({ id: n, label: n, count: counts.get(n) ?? 0 })),
    ];
  }, [dayGames, league]);

  const visible = league === ALL ? dayGames : dayGames.filter((g) => g.league === league);
  const favGames = favorites.length ? sortGames(visible.filter((g) => involvesTeam(g, favorites))) : [];
  const favIds = new Set(favGames.map((g) => g.id));

  const groups = new Map<string, Game[]>();
  for (const g of visible) {
    if (favIds.has(g.id)) continue;
    groups.set(g.league, [...(groups.get(g.league) ?? []), g]);
  }
  const sections = sortLeagues([...groups.keys()]).map((name) => ({ name, games: sortGames(groups.get(name)!) }));

  const showDate = day === 'earlier' || day === 'later';
  const loading = games === null && !error;

  return (
    <div className="mx-auto min-h-dvh max-w-xl">
      <header className="pt-safe sticky top-0 z-40 border-b border-white/5 bg-zinc-950/90 backdrop-blur-md">
        <div className="flex h-12 items-center justify-between pl-4 pr-1">
          <h1 className="text-lg font-bold tracking-tight">
            Sportas
            {liveCount > 0 && (
              <span className="ml-2 rounded-full bg-red-500/15 px-2 py-0.5 align-middle text-xs font-semibold text-red-400">
                {liveCount} gyvai
              </span>
            )}
          </h1>
          <button
            type="button"
            onClick={refresh}
            aria-label="Atnaujinti"
            className="grid size-11 place-items-center rounded-full text-zinc-400 active:bg-white/5"
          >
            <RefreshCw className={`size-5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
        <div className="flex flex-col gap-2 pb-2.5">
          <ChipRow
            label="Diena"
            variant="tabs"
            chips={dayChips}
            active={day}
            onSelect={(id) => setPickedDay(id as DayKey)}
          />
          {dayGames.length > 0 && (
            <ChipRow label="Lyga" variant="pills" chips={leagueChips} active={league} onSelect={setLeague} />
          )}
        </div>
      </header>

      {error && games && (
        <div role="status" className="mx-4 mt-3 rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-300">
          {error}. Rodomi paskutiniai duomenys.
        </div>
      )}

      <main className="pb-safe">
        {loading && <Skeleton />}

        {!loading && !games && (
          <Empty title="Nepavyko gauti rezultatų" action={{ label: 'Bandyti dar kartą', onClick: refresh }} />
        )}

        {games && visible.length === 0 && (
          <Empty
            title={league === ALL ? 'Šią dieną rungtynių nėra' : `${league}: šią dieną rungtynių nėra`}
            action={league !== ALL ? { label: 'Rodyti visas lygas', onClick: () => setLeague(ALL) } : undefined}
          />
        )}

        {favGames.length > 0 && (
          <Section title="Mėgstamos" games={favGames} showDate={showDate} isFavorite={isFavorite} onStar={setSheetGame} />
        )}
        {sections.map((s) => (
          <Section
            key={s.name}
            title={s.name}
            games={s.games}
            showDate={showDate}
            isFavorite={isFavorite}
            onStar={setSheetGame}
          />
        ))}

        {games && (
          <p className="px-4 pt-8 text-center text-xs text-zinc-600">
            Duomenys: sportas.lt · atnaujinama kas 15 s
          </p>
        )}
      </main>

      <FavoriteSheet game={sheetGame} isFavorite={isFavorite} onToggle={toggleFavorite} onClose={closeSheet} />
    </div>
  );
}

function Section({
  title,
  games,
  showDate,
  isFavorite,
  onStar,
}: {
  title: string;
  games: Game[];
  showDate: boolean;
  isFavorite: (t: string) => boolean;
  onStar: (g: Game) => void;
}) {
  const live = games.filter((g) => g.status === 'live').length;
  return (
    <section className="mt-4">
      <h2 className="flex items-center gap-2 px-4 pb-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-400">
        {title}
        {live > 0 && <span className="text-red-400">· {live} gyvai</span>}
      </h2>
      <ul className="divide-y divide-white/5 border-y border-white/5 bg-zinc-900/40">
        {games.map((g) => (
          <GameRow key={g.id} game={g} showDate={showDate} isFavorite={isFavorite} onStar={onStar} />
        ))}
      </ul>
    </section>
  );
}

function Empty({ title, action }: { title: string; action?: { label: string; onClick: () => void } }) {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-24 text-center">
      <p className="text-base text-zinc-400">{title}</p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="min-h-11 rounded-full bg-zinc-800 px-5 text-sm font-medium text-zinc-100 active:bg-zinc-700"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="mt-4 animate-pulse divide-y divide-white/5 border-y border-white/5" aria-label="Kraunama">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-4">
          <div className="h-4 w-8 rounded bg-zinc-800" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-4 w-2/3 rounded bg-zinc-800" />
            <div className="h-4 w-1/2 rounded bg-zinc-800" />
          </div>
        </div>
      ))}
    </div>
  );
}
