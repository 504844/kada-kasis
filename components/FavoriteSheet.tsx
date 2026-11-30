import { useEffect } from 'react';
import { Star } from 'lucide-react';
import { Game } from '../types';
import { TeamLogo } from './TeamLogo';

interface Props {
  game: Game | null;
  isFavorite: (team: string) => boolean;
  onToggle: (team: string) => void;
  onClose: () => void;
}

export function FavoriteSheet({ game, isFavorite, onToggle, onClose }: Props) {
  useEffect(() => {
    if (!game) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game, onClose]);

  if (!game) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end" role="dialog" aria-modal="true" aria-label="Mėgstamos komandos">
      <button type="button" aria-label="Uždaryti" onClick={onClose} className="absolute inset-0 bg-black/60" />
      <div className="pb-safe relative w-full rounded-t-2xl border-t border-white/10 bg-zinc-900 px-4 pt-3">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-700" />
        <p className="mb-2 px-1 text-sm text-zinc-400">Mėgstamų komandų rungtynės rodomos viršuje</p>
        <ul className="divide-y divide-white/5">
          {[game.homeTeam, game.awayTeam].map((team) => {
            const fav = isFavorite(team.name);
            return (
              <li key={team.id}>
                <button
                  type="button"
                  onClick={() => onToggle(team.name)}
                  aria-pressed={fav}
                  className="flex min-h-14 w-full items-center gap-3 px-1 text-left active:bg-white/5"
                >
                  <TeamLogo src={team.logo} name={team.name} />
                  <span className="flex-1 text-base text-zinc-100">{team.name}</span>
                  <Star className={`size-6 ${fav ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'}`} />
                </button>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          onClick={onClose}
          className="mt-3 min-h-12 w-full rounded-xl bg-zinc-800 text-base font-medium text-zinc-100 active:bg-zinc-700"
        >
          Gerai
        </button>
      </div>
    </div>
  );
}
