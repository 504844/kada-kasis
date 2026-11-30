import { ApiGame, Game, GameStatus } from '../types';

function fullLogoUrl(logo: string): string {
  if (!logo) return '';
  if (logo.startsWith('http')) return logo;
  return `https://www.sportas.lt${logo}`;
}

function toStatus(status: string, isLive: string | number): GameStatus {
  if (String(isLive) === '1') return 'live';
  const s = status.toLowerCase();
  if (s.includes('neprasidėjo')) return 'scheduled';
  if (s.includes('pasibaigė')) return 'final';
  return 'live';
}

function compactPeriod(fullStatus: string, quarter: string): string {
  if (!fullStatus) return quarter;
  // Longer roman numerals first so "II" isn't matched as "I".
  const s = fullStatus
    .replace(/^GYVAI\.?\s*/i, '')
    .replace(/IV\s*kėlinys/i, '4 kėl')
    .replace(/III\s*kėlinys/i, '3 kėl')
    .replace(/II\s*kėlinys/i, '2 kėl')
    .replace(/I\s*kėlinys/i, '1 kėl')
    .replace(/Pratęsimas/i, 'OT')
    .replace(/(\d+)\s*min\.?/gi, "$1'")
    .replace(/,/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return s || quarter;
}

function score(v: string): number | null {
  const n = parseInt(v, 10);
  return Number.isNaN(n) ? null : n;
}

export function transformApiGame(g: ApiGame): Game {
  const status = toStatus(g.event_status, g.is_live);
  return {
    id: g.event_key,
    sport: g.sport_type || 'basketball',
    homeTeam: { id: g.home_team_key, name: g.event_home_team, logo: fullLogoUrl(g.event_home_team_logo) },
    awayTeam: { id: g.away_team_key, name: g.event_away_team, logo: fullLogoUrl(g.event_away_team_logo) },
    homeScore: score(g.event_home_team_score),
    awayScore: score(g.event_away_team_score),
    status,
    startTime: new Date(parseInt(g.event_timestamp, 10) * 1000),
    league: g.league_name,
    period: status === 'live' ? compactPeriod(g.full_status, g.event_quarter) : undefined,
  };
}
