// GET /api/history — the last ~30 sessions per stock, used for the weekend table and the forecast score.
// Each session: [day, prevClose, open, refPrevClose, hl0900, hlEve]
//   prevClose / open : the stock's (or ETF's) previous regular close and its opening print (Yahoo daily bars)
//   refPrevClose     : the previous close of what the Hyperliquid market tracks (the index for SPY / QQQ, else the stock)
//   hl0900           : Hyperliquid HIP-3 price at 09:00 ET, 30 minutes before the bell (open of the 09:00 hourly candle)
//   hlEve            : Hyperliquid price at 20:00 ET the evening before (Sunday 20:00 for a Monday)
const { STOCKS, hl, daily, nyDay, nyHour, send } = require('./_lib');

async function one(x) {
  const now = Date.now();
  const [bars, refBars, candles] = await Promise.all([
    daily(x.s, '3mo'),
    x.ref ? daily(x.ref, '3mo') : Promise.resolve(null),
    hl({ type: 'candleSnapshot', req: { coin: x.hl, interval: '1h', startTime: now - 62 * 86400e3, endTime: now } }),
  ]);
  const at = new Map();                                    // 'YYYY-MM-DD HH' (New York) -> open price of that hourly candle
  for (const c of candles) at.set(nyDay(c.t) + ' ' + String(nyHour(c.t)).padStart(2, '0'), +c.o);
  const refClose = new Map((refBars || bars).map((b) => [b.day, b.close]));
  const out = [];
  for (let i = 1; i < bars.length; i++) {
    const d = bars[i].day, prev = bars[i - 1];
    const h9 = at.get(d + ' 09');
    if (h9 === undefined) continue;                        // no Hyperliquid history that morning
    const eve = new Date(Date.parse(d + 'T12:00:00Z') - 86400e3).toISOString().slice(0, 10);
    out.push([d, prev.close, bars[i].open, refClose.get(prev.day) || null, h9, at.get(eve + ' 20') ?? null, prev.day]);
  }
  return out.slice(-30);
}

module.exports = async (req, res) => {
  const res2 = await Promise.allSettled(STOCKS.map(one));
  const stocks = {}, errors = {};
  res2.forEach((r, i) => { if (r.status === 'fulfilled' && r.value.length) stocks[STOCKS[i].s] = r.value; else errors[STOCKS[i].s] = r.reason ? String(r.reason.message || r.reason) : 'empty'; });
  if (!Object.keys(stocks).length) return send(res, 502, { error: 'no history', errors }, 'no-store');
  send(res, 200, { asOf: new Date().toISOString(), fields: ['day', 'prevClose', 'open', 'refPrevClose', 'hl0900', 'hlEve', 'prevDay'], stocks, errors }, 's-maxage=1800, stale-while-revalidate=86400');
};
