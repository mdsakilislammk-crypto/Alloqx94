export async function onRequestGet({ request, env }) {
  if (!env.OTCFEED_API_KEY) return Response.json({ ok: false, error: "Add OTCFEED_API_KEY in Cloudflare Pages Settings > Variables and Secrets." }, { status: 503 });
  const symbol = new URL(request.url).searchParams.get("symbol");
  if (!symbol || !/^[A-Za-z0-9._-]+$/.test(symbol)) return Response.json({ ok: false, error: "Invalid symbol" }, { status: 400 });
  try {
    const qs = new URLSearchParams({ symbol, broker: "quotex", tf: "15s", limit: "200" });
    const r = await fetch(`https://otcfeed.com/v1/candles?${qs}`, { headers: { Authorization: `Bearer ${env.OTCFEED_API_KEY}` } });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) return Response.json({ ok: false, error: data.error || data.code || `OTCFeed HTTP ${r.status}` }, { status: r.status });
    return Response.json(data);
  } catch (e) { return Response.json({ ok: false, error: "Could not reach OTCFeed." }, { status: 502 }); }
}
