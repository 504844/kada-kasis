import { memo } from 'react';
import { Star } from 'lucide-react';
import { Game, Team } from '../types';
import { formatShortDate, formatTime, isClutch } from '../lib/games';
import { TeamLogo } from './TeamLogo';

interface Props {
  game: Game;
  showDate?: boolean;
  showLeague?: boolean;
  favorites: Set<string>;
}

function StatusCell({ game, showDate }: { game: Game; showDate?: boolean }) {
  if (game.status === 'live') {
    return (
      <div className="flex flex-col items-center gap-1 text-red-500">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-500 opacity-60" />
          <span className="relative inline-flex size-2 rounded-full bg-red-500" />
        </span>
        <span className="text-center text-[11px] font-semibold leading-tight">{game.period || 'Gyvai'}</span>
      </div>
    );
  }
  if (game.status === 'final') {
    return (
      <div className="flex flex-col items-center text-xs text-zinc-500">
        {showDate && <span className="tabular-nums">{formatShortDate(game.startTime)}</span>}
        <span>Pab.</span>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center text-zinc-300">
      {showDate && <span className="text-[11px] tabular-nums text-zinc-500">{formatShortDate(game.startTime)}</span>}
      <span className="text-sm font-medium tabular-nums">{formatTime(game.startTime)}</span>
    </div>
  );
}

function TeamLine({
  team,
  score,
  tone,
  favorite,
}: {
  team: Team;
  score: number | null;
  tone: 'live' | 'win' | 'lose' | 'neutral';
  favorite: boolean;
}) {
  const name = tone === 'lose' ? 'text-zinc-500' : 'text-zinc-100';
  const num =
    tone === 'live' ? 'font-bold text-white' : tone === 'lose' ? 'text-zinc-500' : 'font-semibold text-zinc-100';
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <TeamLogo src={team.logo} name={team.name} />
      <span className={`min-w-0 flex-1 truncate text-[15px] ${name} ${tone === 'win' ? 'font-semibold' : ''}`}>
        {team.name}
        {favorite && (
          <Star aria-label="sekama" className="ml-1.5 inline size-3 -translate-y-px fill-amber-400 text-amber-400" />
        )}
      </span>
      <span className={`w-10 text-right text-[15px] tabular-nums ${num}`}>{score ?? ''}</span>
    </div>
  );
}

export const GameRow = memo(function GameRow({ game, showDate, showLeague, favorites }: Props) {
  const { homeTeam, awayTeam, homeScore, awayScore, status } = game;
  const hasScores = status !== 'scheduled' && homeScore !== null && awayScore !== null;
  const homeWon = status === 'final' && hasScores && homeScore! > awayScore!;
  const awayWon = status === 'final' && hasScores && awayScore! > homeScore!;
  const tone = (won: boolean, lost: boolean) =>
    status === 'live' ? 'live' : won ? 'win' : lost ? 'lose' : ('neutral' as const);

  return (
    <li className={`flex items-stretch pr-4 ${isClutch(game) ? 'bg-red-500/[0.07]' : ''}`}>
      <div className="flex w-16 shrink-0 items-center justify-center py-3">
        <StatusCell game={game} showDate={showDate} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 py-3">
        {showLeague && <span className="truncate text-[11px] text-zinc-500">{game.league}</span>}
        <TeamLine
          team={homeTeam}
          score={hasScores ? homeScore : null}
          tone={tone(homeWon, awayWon)}
          favorite={favorites.has(homeTeam.name)}
        />
        <TeamLine
          team={awayTeam}
          score={hasScores ? awayScore : null}
          tone={tone(awayWon, homeWon)}
          favorite={favorites.has(awayTeam.name)}
        />
      </div>
    </li>
  );
});
