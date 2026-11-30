import { CalendarDays, Star } from 'lucide-react';

export type Tab = 'games' | 'favorites';

export function BottomNav({ tab, onChange, liveFavCount }: { tab: Tab; onChange: (t: Tab) => void; liveFavCount: number }) {
  const items = [
    { id: 'games' as const, label: 'Rungtynės', Icon: CalendarDays },
    { id: 'favorites' as const, label: 'Mėgstami', Icon: Star },
  ];
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-zinc-950/95 backdrop-blur-md"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto flex max-w-xl">
        {items.map(({ id, label, Icon }) => {
          const on = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={on ? 'page' : undefined}
              className={`relative flex h-14 flex-1 flex-col items-center justify-center gap-0.5 ${
                on ? 'text-white' : 'text-zinc-500'
              }`}
            >
              <Icon className={`size-6 ${on && id === 'favorites' ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span className="text-[11px] font-medium">{label}</span>
              {id === 'favorites' && liveFavCount > 0 && (
                <span className="absolute top-2 left-1/2 ml-2 size-2 rounded-full bg-red-500" aria-label="vyksta rungtynės" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
