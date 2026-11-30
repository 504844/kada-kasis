import { useCallback, useMemo, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { useGameApi } from './hooks/useGameApi';
import { useLocalStorage } from './hooks/useLocalStorage';
import { gameDateKey, groupByLeague, involvesTeam, sortGames, toDateKey } from './lib/games';
import { Game, Team } from './types';
import { DateStrip } from './components/DateStrip';
import { LeagueSection } from './components/LeagueSection';
import { GameRow } from './components/GameRow';
import { BottomNav, Tab } from './components/BottomNav';
import { TeamPicker } from './components/TeamPicker';
import { TeamLogo } from './components/TeamLogo';

const toggleIn = (list: string[], item: string) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

export default function App() {
  const { games, error, refreshing, refresh } = useGameApi();
  const [tab, setTab] = useState<Tab>('games');
  const [favoriteList, setFavoriteList] = useLocalStorage<string[]>('favorite_teams', []);
  const [pinned, setPinned] = useLocalStorage<string[]>('pinned_leagues', []);
  const [collapsed, setCollapsed] = useLocalStorage<string[]>('collapsed_leagues', []);
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [liveOnly, setLiveOnly] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const favorites = useMemo(() => new Set(favoriteList), [favoriteList]);
  const toggleFavorite = useCallback((t: string) => setFavoriteList((p) => toggleIn(p, t)), [setFavoriteList]);
  const closePicker = useCallback(() => setPickerOpen(false), []);

  const all = games ?? [];
  const today = toDateKey(new Date());
  const live = all.filter((g) => g.status === 'live');
  const liveFavCount = live.filter((g) => involvesTeam(g, favorites)).length;

  const byDate = useMemo(() => {
    const map = new Map<string, Game[]>();
    for (const g of games ?? []) {
      const k = gameDateKey(g);
      map.set(k, [...(map.get(k) ?? []), g]);
    }
    return map;
  }, [games]);

  const dates = useMemo(() => [...new Set([...byDate.keys(), today])].sort(), [byDate, today]);

  // Default to today; if today is empty, the next day with games (else the latest past one).
  const selectedDate =
    pickedDate ??
    (byDate.get(today)?.length ? today : dates.find((d) => d > today && byDate.has(d)) ?? [...dates].reverse().find((d) => byDate.has(d)) ?? today);

  const effectiveLiveOnly = liveOnly && live.length > 0;
  const dayGames = effectiveLiveOnly ? live : byDate.get(selectedDate) ?? [];
  const sections = groupByLeague(dayGames, pinned);

  const loading = games === null && !error;
  const mainPad = 'pb-[calc(env(safe-area-inset-bottom)+5rem)]';

  return (
    <div className="mx-auto min-h-dvh max-w-xl">
      <header className="pt-safe sticky top-0 z-30 border-b border-white/5 bg-zinc-950/90 backdrop-blur-md">
        <div className="flex h-12 items-center justify-between pl-4 pr-1">
          <h1 className="text-lg font-bold tracking-tight">{tab === 'games' ? 'Sportas' : 'Mėgstami'}</h1>
          <div className="flex items-center">
            {tab === 'favorites' && favoriteList.length > 0 && (
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="min-h-11 rounded-full px-3 text-sm font-medium text-zinc-300 active:bg-white/5"
              >
                Redaguoti
              </button>
            )}
            <button
              type="button"
              onClick={refresh}
              aria-label="Atnaujinti"
              className="grid size-11 place-items-center rounded-full text-zinc-400 active:bg-white/5"
            >
              <RefreshCw className={`size-5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
        {tab === 'games' && games && (
          <div className="pb-2">
            <DateStrip
              dates={dates}
              selected={selectedDate}
              onSelect={(d) => {
                setPickedDate(d);
                setLiveOnly(false);
              }}
              liveCount={live.length}
              liveOnly={effectiveLiveOnly}
              onToggleLive={() => setLiveOnly((v) => !v)}
            />
          </div>
        )}
      </header>

      {error && games && (
        <div role="status" className="mx-4 mt-3 rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-300">
          {error}. Rodomi paskutiniai duomenys.
        </div>
      )}

      <main className={mainPad}>
        {loading && <Skeleton />}
        {!loading && !games && (
          <Empty title="Nepavyko gauti rezultatų" action={{ label: 'Bandyti dar kartą', onClick: refresh }} />
        )}

        {games && tab === 'games' && (
          <>
            {sections.length === 0 && <Empty title="Šią dieną rungtynių nėra" />}
            {sections.map((s) => (
              <LeagueSection
                key={s.league}
                league={s.league}
                games={s.games}
                favorites={favorites}
                pinned={pinned.includes(s.league)}
                collapsed={collapsed.includes(s.league)}
                onTogglePin={() => setPinned((p) => toggleIn(p, s.league))}
                onToggleCollapse={() => setCollapsed((c) => toggleIn(c, s.league))}
              />
            ))}
            {sections.length > 0 && pinned.length === 0 && (
              <p className="px-6 pt-6 text-center text-xs leading-relaxed text-zinc-500">
                Paspauskite smeigtuką prie lygos, kad ji visada būtų viršuje.
              </p>
            )}
          </>
        )}

        {games && tab === 'favorites' && (
          <FavoritesView
            games={all}
            favorites={favorites}
            favoriteList={favoriteList}
            onEdit={() => setPickerOpen(true)}
          />
        )}

        {games && (
          <p className="px-4 pt-8 text-center text-xs text-zinc-600">Duomenys: sportas.lt · atnaujinama automatiškai</p>
        )}
      </main>

      <BottomNav
        tab={tab}
        onChange={(t) => {
          setTab(t);
          window.scrollTo({ top: 0 });
        }}
        liveFavCount={liveFavCount}
      />
      <TeamPicker open={pickerOpen} games={all} favorites={favorites} onToggle={toggleFavorite} onClose={closePicker} />
    </div>
  );
}

function FavoritesView({
  games,
  favorites,
  favoriteList,
  onEdit,
}: {
  games: Game[];
  favorites: Set<string>;
  favoriteList: string[];
  onEdit: () => void;
}) {
  if (favoriteList.length === 0) {
    return (
      <Empty
        title="Sekite komandas"
        text="Pasirinktų komandų rungtynės ir rezultatai bus rodomi čia, visų dienų vienoje vietoje."
        action={{ label: 'Pasirinkti komandas', onClick: onEdit, primary: true }}
      />
    );
  }

  const mine = games.filter((g) => involvesTeam(g, favorites));
  const live = sortGames(mine.filter((g) => g.status === 'live'));
  const upcoming = sortGames(mine.filter((g) => g.status === 'scheduled'));
  const results = sortGames(mine.filter((g) => g.status === 'final')).slice(0, 10);

  // Logos for the followed-team chips, taken from the feed when available.
  const logos = new Map<string, Team>();
  for (const g of games) for (const t of [g.homeTeam, g.awayTeam]) if (favorites.has(t.name)) logos.set(t.name, t);

  return (
    <>
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pt-3">
        {favoriteList.map((name) => (
          <button
            key={name}
            type="button"
            onClick={onEdit}
            className="flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-zinc-800/70 pr-3.5 pl-2 text-sm text-zinc-200 active:bg-zinc-700"
          >
            <TeamLogo src={logos.get(name)?.logo ?? ''} name={name} />
            {name}
          </button>
        ))}
        <button
          type="button"
          onClick={onEdit}
          className="flex min-h-10 shrink-0 items-center gap-1 rounded-full border border-dashed border-white/20 px-3.5 text-sm text-zinc-400 active:bg-white/5"
        >
          <Plus className="size-4" /> Pridėti
        </button>
      </div>

      {mine.length === 0 && <Empty title="Artimiausiu metu rungtynių nėra" />}
      <FavGroup title="Gyvai" games={live} favorites={favorites} accent />
      <FavGroup title="Artimiausios" games={upcoming} favorites={favorites} />
      <FavGroup title="Rezultatai" games={results} favorites={favorites} />
    </>
  );
}

function FavGroup({ title, games, favorites, accent }: { title: string; games: Game[]; favorites: Set<string>; accent?: boolean }) {
  if (games.length === 0) return null;
  return (
    <section className="mt-5">
      <h2 className={`px-4 pb-1.5 text-xs font-semibold uppercase tracking-wide ${accent ? 'text-red-400' : 'text-zinc-400'}`}>
        {title}
      </h2>
      <ul className="divide-y divide-white/5 border-y border-white/5 bg-zinc-900/40">
        {games.map((g) => (
          <GameRow key={g.id} game={g} favorites={favorites} showDate={g.status !== 'live'} showLeague />
        ))}
      </ul>
    </section>
  );
}

function Empty({
  title,
  text,
  action,
}: {
  title: string;
  text?: string;
  action?: { label: string; onClick: () => void; primary?: boolean };
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-8 py-20 text-center">
      <p className="text-base font-medium text-zinc-300">{title}</p>
      {text && <p className="text-sm leading-relaxed text-zinc-500">{text}</p>}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className={`mt-2 min-h-12 rounded-full px-6 text-base font-semibold ${
            action.primary ? 'bg-white text-zinc-950 active:bg-zinc-200' : 'bg-zinc-800 text-zinc-100 active:bg-zinc-700'
          }`}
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
