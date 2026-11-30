export interface ApiGame {
  event_key: string;
  sport_type?: string;
  event_timestamp: string;
  event_status: string;
  event_home_team: string;
  home_team_key: string;
  event_home_team_score: string;
  event_away_team_score: string;
  event_away_team: string;
  away_team_key: string;
  league_name: string;
  league_key: string;
  event_home_team_logo: string;
  event_away_team_logo: string;
  event_quarter: string;
  is_live: string | number;
  full_status: string;
  day_filter: string;
}

export interface Team {
  id: string;
  name: string;
  logo: string;
}

export type GameStatus = 'scheduled' | 'live' | 'final';

export interface Game {
  id: string;
  sport: 'basketball' | 'football' | string;
  homeTeam: Team;
  awayTeam: Team;
  homeScore: number | null;
  awayScore: number | null;
  status: GameStatus;
  startTime: Date;
  league: string;
  /** Compact live period, e.g. "3 kėl 4'" */
  period?: string;
}

export type DayKey = 'earlier' | 'yesterday' | 'today' | 'tomorrow' | 'later';
