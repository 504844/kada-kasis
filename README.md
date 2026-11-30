# Sportas

Phone-first live scores (basketball and football) at https://sportas.vercel.app.

- **Data:** `api/scoreboard.ts` is a Vercel Function that fetches the sportas.lt scoreboard feed server-side (no CORS) and caches it at the edge for 5 s. The app polls it every 15 s while visible and pauses in the background.
- **UI:** React 19 + Tailwind 4 (built at compile time). Day tabs, league chips, compact rows, favourite teams pinned to the top (stored in `localStorage`).
- **Install:** add to home screen; ships a web manifest and icons.

```
npm install
npm run dev        # Vite dev server; /api/scoreboard is proxied to sportas.lt
npm run build
npm run typecheck
```
