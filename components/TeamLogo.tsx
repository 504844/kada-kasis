import { useState } from 'react';

export function TeamLogo({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        aria-hidden
        className="grid size-5 shrink-0 place-items-center rounded-full bg-zinc-800 text-[10px] font-semibold text-zinc-400"
      >
        {name.charAt(0)}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      width={20}
      height={20}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="size-5 shrink-0 rounded-full bg-white/5 object-contain"
    />
  );
}
