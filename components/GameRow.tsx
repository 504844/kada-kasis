import { memo } from 'react';
import { Star } from 'lucide-react';
import { Game, Team } from '../types';
import { formatDate, formatTime, isClutch } from '../lib/games';
import { TeamLogo } from './TeamLogo';

interface Props {
  game: Game;
  showDate: boolean;
  isFavorite: (team: string) => boolean;
  onStar: (game: Game) => void;
}

function StatusCell({ game, showDate }: { game: Game; showDate: boolean }) {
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
        {showDate && <span className="tabular-nums">{formatDate(game.startTime)}</span>}
        <span>Pab.</span>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center text-zinc-300">
      {showDate && <span className="text-[11px] tabular-nums text-zinc-500">{formatDate(game.startTime)}</span>}
      <span className="text-sm font-medium tabular-nums">{formatTime(game.startTime)}</span>
    </div>
  );
}

function TeamLine({
  team,
  score,
  dim,
  bold,
  live,
  favorite,
}: {
  team: Team;
  score: number | null;
  dim: boolean;
  bold: boolean;
  live: boolean;
  favorite: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <TeamLogo src={team.logo} name={team.name} />
      <span
        className={`min-w-0 flex-1 truncate text-[15px] ${dim ? 'text-zinc-500' : 'text-zinc-100'} ${
          bold ? 'font-semibold' : ''
        }`}
      >
        {team.name}
        {favorite && <Star aria-label="mėgstama" className="ml-1.5 inline size-3 -translate-y-px fill-amber-400 text-amber-400" />}
      </span>
      <span
        className={`w-9 text-right text-[15px] tabular-nums ${
          live ? 'font-bold text-white' : dim ? 'text-zinc-500' : 'font-semibold text-zinc-100'
        }`}
      >
        {score ?? ''}
      </span>
    </div>
  );
}

export const GameRow = memo(function GameRow({ game, showDate, isFavorite, onStar }: Props) {
  const { homeTeam, awayTeam, homeScore, awayScore, status } = game;
  const hasScores = status !== 'scheduled' && homeScore !== null && awayScore !== null;
  const homeWon = status === 'final' && hasScores && homeScore! > awayScore!;
  const awayWon = status === 'final' && hasScores && awayScore! > homeScore!;
  const clutch = isClutch(game);
  const homeFav = isFavorite(homeTeam.name);
  const awayFav = isFavorite(awayTeam.name);
  const anyFav = homeFav || awayFav;

  return (
    <li className={`flex items-stretch ${clutch ? 'bg-red-500/[0.07]' : ''}`}>
      <div className="flex w-14 shrink-0 items-center justify-center py-3">
        <StatusCell game={game} showDate={showDate} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 py-3">
        <TeamLine
          team={homeTeam}
          score={hasScores ? homeScore : null}
          dim={awayWon}
          bold={homeWon}
          live={status === 'live'}
          favorite={homeFav}
        />
        <TeamLine
          team={awayTeam}
          score={hasScores ? awayScore : null}
          dim={homeWon}
          bold={awayWon}
          live={status === 'live'}
          favorite={awayFav}
        />
      </div>

      <button
        type="button"
        onClick={() => onStar(game)}
        aria-label="Mėgstamos komandos"
        aria-haspopup="dialog"
        className="flex w-12 shrink-0 items-center justify-center text-zinc-600 active:bg-white/5"
      >
        <Star className={`size-5 ${anyFav ? 'fill-amber-400 text-amber-400' : ''}`} />
      </button>
    </li>
  );
});
