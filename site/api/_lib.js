// Shared helpers for the AFTERHOURS API (files starting with _ are not served by Vercel).
const UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36', accept: 'application/json' };

// [ticker, xStock mint, Hyperliquid HIP-3 market, Yahoo ref for that market when it is an index]
const STOCKS = [
  ['SPY', 'XsoCS1TfEyfFhfvj8EtZ528L3CaKBDBRqRapnBbDF2W', 'xyz:SP500', '^GSPC'],
  ['QQQ', 'Xs8S1uUs1zvS2p7iwtsG3b6fkhpvmwz4GYU3gWAmWHZ', 'xyz:XYZ100', '^NDX'],
  ['TSLA', 'XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB', 'xyz:TSLA'],
  ['NVDA', 'Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh', 'xyz:NVDA'],
  ['AAPL', 'XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp', 'xyz:AAPL'],
  ['MSFT', 'XspzcW1PRtgf6Wj92HCiZdjzKCyFekVD8P5Ueh3dRMX', 'xyz:MSFT'],
  ['GOOGL', 'XsCPL9dNWBMvFtTmwcCA5v3xWPSMEBCszbQdiLLq6aN', 'xyz:GOOGL'],
  ['AMZN', 'Xs3eBt7uRfJX8QUs4suhyU8p2M6DoUDrJyWBa8LLZsg', 'xyz:AMZN'],
  ['META', 'Xsa62P5mvPszXL1krVUnU5ar38bBSVcWAB6fmPCo5Zu', 'xyz:META'],
  ['MSTR', 'XsP7xzNPvEHS1m6qfanPUGjNmdnmsLKEoNAnHjdxxyZ', 'xyz:MSTR'],
  ['COIN', 'Xs7ZdzSHLU9ftNJsii5fCeJhoRWSC32SQGzGQtePxNu', 'xyz:COIN'],
  ['HOOD', 'XsvNBAYkrDRNhA7wPHQfX3ZUXZyZLdnCQDfHZ56bzpg', 'xyz:HOOD'],
  ['CRCL', 'XsueG8BtpquVJX9LVLLEGuViXUungE6WmK5YZ3p3bd1', 'xyz:CRCL'],
  ['PLTR', 'XsoBhf2ufR8fTyNSjqfU71DYGaE6Z3SUGAidpzriAA4', 'xyz:PLTR'],
  ['GME', 'Xsf9mBktVB9BSU5kf4nHxPq5hCBJ2j2ui3ecFGxPRGc', 'xyz:GME'],
  ['INTC', 'XshPgPdXFRWB8tP1j82rebb2Q9rPgGX37RuqzohmArM', 'xyz:INTC'],
].map(([s, mint, hl, ref]) => ({ s, mint, hl, ref }));

const withTimeout = (p, ms = 8000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
async function json(url, opts = {}) {
  const r = await withTimeout(fetch(url, opts));
  if (!r.ok) throw new Error(url.split('?')[0] + ' ' + r.status);
  return r.json();
}
const hl = (body) => json('https://api.hyperliquid.xyz/info', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

/** Yahoo spark: { SYM: { price, prev, time } } — price is the regular-session price (the close once NYSE has closed). */
async function spark(symbols) {
  const out = {};
  for (let i = 0; i < symbols.length; i += 20) {
    const chunk = symbols.slice(i, i + 20).map(encodeURIComponent).join(',');
    let j;
    try { j = await json(`https://query1.finance.yahoo.com/v7/finance/spark?symbols=${chunk}&range=1d&interval=1d`, { headers: UA }); }
    catch (e) { j = await json(`https://query2.finance.yahoo.com/v7/finance/spark?symbols=${chunk}&range=1d&interval=1d`, { headers: UA }); }
    for (const r of j.spark.result || []) {
      const m = r.response && r.response[0] && r.response[0].meta;
      if (m && m.regularMarketPrice) out[r.symbol] = { price: m.regularMarketPrice, prev: m.chartPreviousClose, time: m.regularMarketTime, period: m.currentTradingPeriod && m.currentTradingPeriod.regular };
    }
  }
  return out;
}

/** Yahoo daily bars: [{ day: 'YYYY-MM-DD' (New York), open, close }] */
async function daily(symbol, range = '3mo') {
  const j = await json(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=1d`, { headers: UA });
  const x = j.chart.result[0], q = x.indicators.quote[0];
  return x.timestamp.map((t, i) => ({ day: nyDay(t * 1000), open: q.open[i], close: q.close[i] })).filter((b) => b.open && b.close);
}

const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const nyParts = (ms) => { const o = {}; for (const p of fmt.formatToParts(new Date(ms))) o[p.type] = p.value; return o; };
const nyDay = (ms) => { const o = nyParts(ms); return `${o.year}-${o.month}-${o.day}`; };
const nyHour = (ms) => +nyParts(ms).hour;

function send(res, status, body, cache) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('access-control-allow-origin', '*');
  if (cache) res.setHeader('cache-control', cache);
  res.end(JSON.stringify(body));
}

module.exports = { STOCKS, json, hl, spark, daily, nyDay, nyHour, nyParts, send, withTimeout };
