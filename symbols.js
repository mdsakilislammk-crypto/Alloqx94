export async function onRequestGet({ env }) {
  if (!env.OTCFEED_API_KEY) return Response.json({ ok: false, error: "Add OTCFEED_API_KEY in Cloudflare Pages Settings > Variables and Secrets." }, { status: 503 });
  try {
    const r = await fetch("https://otcfeed.com/v1/brokers/quotex/symbols", { headers: { Authorization: `Bearer ${env.OTCFEED_API_KEY}` } });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) return Response.json({ ok: false, error: data.error || data.code || `OTCFeed HTTP ${r.status}` }, { status: r.status });
    return Response.json(data);
  } catch (e) { return Response.json({ ok: false, error: "Could not reach OTCFeed." }, { status: 502 }); }
}
