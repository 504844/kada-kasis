import { DayKey, Game } from '../types';

export const DAY_LABELS: Record<DayKey, string> = {
  earlier: 'Anksčiau',
  yesterday: 'Vakar',
  today: 'Šiandien',
  tomorrow: 'Rytoj',
  later: 'Vėliau',
};

export const DAY_ORDER: DayKey[] = ['earlier', 'yesterday', 'today', 'tomorrow', 'later'];

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export function dayKeyOf(game: Game, now = new Date()): DayKey {
  if (game.status === 'live') return 'today';
  const diff = Math.round((startOfDay(game.startTime) - startOfDay(now)) / 86_400_000);
  if (diff < -1) return 'earlier';
  if (diff === -1) return 'yesterday';
  if (diff === 0) return 'today';
  if (diff === 1) return 'tomorrow';
  return 'later';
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

export function leagueRank(league: string): number {
  const l = league.toLowerCase();
  const exact = LEAGUE_PRIORITY.indexOf(l);
  if (exact !== -1) return exact;
  const partial = LEAGUE_PRIORITY.findIndex((p) => l.includes(p));
  return partial === -1 ? LEAGUE_PRIORITY.length : partial;
}

export function sortLeagues(leagues: string[]): string[] {
  return [...leagues].sort((a, b) => leagueRank(a) - leagueRank(b) || a.localeCompare(b, 'lt'));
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

export function isClutch(game: Game): boolean {
  if (game.status !== 'live' || game.sport !== 'basketball') return false;
  if (game.homeScore === null || game.awayScore === null) return false;
  const p = (game.period || '').toLowerCase();
  const late = p.includes('4') || p.includes('ot');
  return late && Math.abs(game.homeScore - game.awayScore) <= 5;
}

export function involvesTeam(game: Game, teams: string[]): boolean {
  return teams.includes(game.homeTeam.name) || teams.includes(game.awayTeam.name);
}

const timeFmt = new Intl.DateTimeFormat('lt-LT', { hour: '2-digit', minute: '2-digit' });
const dateFmt = new Intl.DateTimeFormat('lt-LT', { month: '2-digit', day: '2-digit' });

export const formatTime = (d: Date) => timeFmt.format(d);
export const formatDate = (d: Date) => dateFmt.format(d);
