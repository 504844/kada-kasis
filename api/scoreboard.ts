// Vercel Function: fetches the scoreboard feed server-side so the browser
// never hits CORS. Served at /api/scoreboard.

const SOURCES = [
  'https://www.sportas.lt/Uploads/scoreboard.js',
  'https://static2.krepsinis.net/Uploads/scoreboard.js',
];

// Look like a normal browser visit from sportas.lt. The previous custom UA
// ("Mozilla/5.0 (sportas.vercel.app)") is an easy thing for upstream to block.
const HEADERS: Record<string, string> = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'application/json, text/javascript, */*; q=0.01',
  'Accept-Language': 'lt-LT,lt;q=0.9,en;q=0.8',
  Referer: 'https://www.sportas.lt/',
};

export async function GET(): Promise<Response> {
  const failures: string[] = [];

  for (const url of SOURCES) {
    const host = new URL(url).host;
    try {
      const res = await fetch(`${url}?t=${Date.now()}`, {
        headers: HEADERS,
        signal: AbortSignal.timeout(8000),
      });
      const text = await res.text();

      if (!res.ok) {
        failures.push(`${host}: HTTP ${res.status}`);
        console.error(`[scoreboard] ${host} HTTP ${res.status}: ${text.slice(0, 200)}`);
        continue;
      }

      let data: unknown;
      try {
        data = JSON.parse(text);
      } catch {
        // e.g. krepsinis.net currently returns plain "Working"
        failures.push(`${host}: not JSON`);
        console.error(`[scoreboard] ${host} not JSON: ${text.slice(0, 200)}`);
        continue;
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
    } catch (err) {
      const msg = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
      failures.push(`${host}: ${msg}`);
      console.error(`[scoreboard] ${host} fetch failed: ${msg}`);
    }
  }

  return new Response(JSON.stringify({ success: false, games: [], errors: failures }), {
    status: 502,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
