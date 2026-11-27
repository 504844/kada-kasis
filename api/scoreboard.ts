// Vercel Function: fetches the scoreboard feed server-side so the browser
// never hits CORS. Served at /api/scoreboard.

const SOURCES = [
  'https://www.sportas.lt/Uploads/scoreboard.js',
  'https://static2.krepsinis.net/Uploads/scoreboard.js',
];

export async function GET(): Promise<Response> {
  for (const url of SOURCES) {
    try {
      const res = await fetch(`${url}?t=${Date.now()}`, {
        headers: { 'User-Agent': 'Mozilla/5.0 (sportas.vercel.app)' },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) continue;

      const text = await res.text();
      let data: unknown;
      try {
        data = JSON.parse(text);
      } catch {
        continue; // e.g. krepsinis.net currently returns plain "Working"
      }

      return new Response(JSON.stringify(data), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          // Cache at Vercel's edge for 5s so polling clients share one upstream hit
          'Cache-Control': 'public, s-maxage=5, stale-while-revalidate=10',
        },
      });
    } catch {
      // try next source
    }
  }

  return new Response(JSON.stringify({ success: false, games: [] }), {
    status: 502,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
