import { Game } from '../types';

/** Local calendar date as YYYY-MM-DD. */
export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Live games always belong to today, even if they tipped off before midnight. */
export function gameDateKey(game: Game, now = new Date()): string {
  return game.status === 'live' ? toDateKey(now) : toDateKey(game.startTime);
}

function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

const WEEKDAYS = ['Sk', 'Pr', 'An', 'Tr', 'Kt', 'Pn', 'Št'];

/** Top/bottom labels for the date strip, e.g. { top: 'Šiandien', bottom: '11-30' }. */
export function dateLabel(key: string, now = new Date()): { top: string; bottom: string } {
  const d = fromDateKey(key);
  const diff = Math.round((d.getTime() - fromDateKey(toDateKey(now)).getTime()) / 86_400_000);
  const bottom = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const top = diff === 0 ? 'Šiandien' : diff === -1 ? 'Vakar' : diff === 1 ? 'Rytoj' : WEEKDAYS[d.getDay()];
  return { top, bottom };
}

// Leagues Lithuanian fans care about most come first; the rest alphabetically.
const LEAGUE_PRIORITY = [
  'eurolyga',
  'lkl',
  'europos taurė',
  'kmt',
  'čempionų lyga',
  'nba',
  'uefa čempionų lyga',
  'uefa europos lyga',
  'konferencijų lyga',
];

function leagueRank(league: string): number {
  const l = league.toLowerCase();
  const exact = LEAGUE_PRIORITY.indexOf(l);
  if (exact !== -1) return exact;
  const partial = LEAGUE_PRIORITY.findIndex((p) => l.includes(p));
  return partial === -1 ? LEAGUE_PRIORITY.length : partial;
}

/** Pinned leagues first (in pin order), then by priority, then alphabetically. */
export function sortLeagues(leagues: string[], pinned: string[] = []): string[] {
  return [...leagues].sort((a, b) => {
    const pa = pinned.indexOf(a);
    const pb = pinned.indexOf(b);
    if (pa !== -1 || pb !== -1) return (pa === -1 ? Infinity : pa) - (pb === -1 ? Infinity : pb);
    return leagueRank(a) - leagueRank(b) || a.localeCompare(b, 'lt');
  });
}

const STATUS_ORDER = { live: 0, scheduled: 1, final: 2 } as const;

export function sortGames(games: Game[]): Game[] {
  return [...games].sort(
    (a, b) =>
      STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
      (a.status === 'final'
        ? b.startTime.getTime() - a.startTime.getTime()
        : a.startTime.getTime() - b.startTime.getTime())
  );
}

export function groupByLeague(games: Game[], pinned: string[] = []) {
  const map = new Map<string, Game[]>();
  for (const g of games) map.set(g.league, [...(map.get(g.league) ?? []), g]);
  return sortLeagues([...map.keys()], pinned).map((league) => ({ league, games: sortGames(map.get(league)!) }));
}

export function isClutch(game: Game): boolean {
  if (game.status !== 'live' || game.sport !== 'basketball') return false;
  if (game.homeScore === null || game.awayScore === null) return false;
  const p = (game.period || '').toLowerCase();
  const late = p.includes('4') || p.includes('ot');
  return late && Math.abs(game.homeScore - game.awayScore) <= 5;
}

export function involvesTeam(game: Game, teams: Set<string>): boolean {
  return teams.has(game.homeTeam.name) || teams.has(game.awayTeam.name);
}

const timeFmt = new Intl.DateTimeFormat('lt-LT', { hour: '2-digit', minute: '2-digit' });

export const formatTime = (d: Date) => timeFmt.format(d);
export const formatShortDate = (d: Date) =>
  `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
