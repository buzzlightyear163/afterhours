// GET /api/board — the gap board as JSON, free for bots and terminals.
// Implied gap per stock = mean of (Solana xStock / last close − 1) and (Hyperliquid HIP-3 / last close − 1).
const { STOCKS, json, hl, spark, send } = require('./_lib');

module.exports = async (req, res) => {
  try {
    const [jup, meta, q] = await Promise.all([
      json('https://lite-api.jup.ag/price/v3?ids=' + STOCKS.map((x) => x.mint).join(',')).catch(() => ({})),
      hl({ type: 'metaAndAssetCtxs', dex: 'xyz' }).catch(() => null),
      spark([...STOCKS.map((x) => x.s), ...STOCKS.filter((x) => x.ref).map((x) => x.ref)]).catch(() => ({})),
    ]);
    const marks = {};
    if (meta) meta[0].universe.forEach((u, i) => { if (meta[1][i] && meta[1][i].markPx) marks[u.name] = +meta[1][i].markPx; });
    const period = (q.SPY || {}).period, now = Date.now() / 1000;
    const open = !!(period && now >= period.start && now < period.end);
    const rows = STOCKS.map((x) => {
      const ref = q[x.s] ? q[x.s].price : null, hRef = x.ref ? (q[x.ref] ? q[x.ref].price : null) : ref;
      const sol = jup[x.mint] ? +jup[x.mint].usdPrice : null, hlp = marks[x.hl] ?? null;
      const gS = sol && ref ? sol / ref - 1 : null, gH = hlp && hRef ? hlp / hRef - 1 : null;
      const gs = [gS, gH].filter((v) => v !== null && isFinite(v));
      const gap = gs.length ? gs.reduce((a, b) => a + b, 0) / gs.length : null;
      const r4 = (v) => (v === null ? null : Math.round(v * 1e6) / 1e6);
      return { stock: x.s, reference: ref, solana: sol, hyperliquid: hlp, hyperliquidMarket: x.hl, gapSolana: r4(gS), gapHyperliquid: r4(gH), impliedGap: r4(gap), apartBps: gS !== null && gH !== null ? Math.round(Math.abs(gS - gH) * 1e4 * 10) / 10 : null };
    }).sort((a, b) => Math.abs(b.impliedGap || 0) - Math.abs(a.impliedGap || 0));
    send(res, 200, {
      asOf: new Date().toISOString(),
      nyse: open ? 'open' : 'closed',
      meaning: open ? 'NYSE is open: impliedGap is the on-chain premium to the live NYSE price.' : 'NYSE is closed: impliedGap is the implied opening gap against the last regular close.',
      sources: { solana: 'Jupiter price API v3 (xStocks)', hyperliquid: 'Hyperliquid info API, HIP-3 dex xyz', reference: 'Yahoo Finance regular session' },
      rows,
    }, 's-maxage=15, stale-while-revalidate=60');
  } catch (e) {
    send(res, 502, { error: String(e.message || e) }, 'no-store');
  }
};
