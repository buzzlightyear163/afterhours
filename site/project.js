/* project.js — AFTERHOURS: CONFIG, the NYSE clock (MKT) and the live data adapter (DATA). Shared by every page. */
/* ---------------- CONFIG: change per project ---------------- */
window.CONFIG = {
  name: 'AFTERHOURS',
  ticker: '$AFTERHOURS',
  ca: '',                                   // fill at launch; empty shows "posted here and on X at launch"
  x: 'https://x.com/',
  site: 'https://afterhours-coral-seven.vercel.app',   // byt till egen domän när den är köpt
  dexscreener: '',
  fees: [['Buyback', 50], ['Data & infra', 30], ['Dev', 20]],   // creator-fee split shown on the site (percent)
  refreshMs: 15000,                         // Solana + Hyperliquid poll
  closeMs: 60000,                           // last-close poll (/api/close)
  /* [ticker, name, xStock mint (Solana), Hyperliquid HIP-3 market, Yahoo ref for that market if it is an index] */
  stocks: [
    ['SPY', 'S&P 500 ETF', 'XsoCS1TfEyfFhfvj8EtZ528L3CaKBDBRqRapnBbDF2W', 'SP500', '^GSPC'],
    ['QQQ', 'Nasdaq-100 ETF', 'Xs8S1uUs1zvS2p7iwtsG3b6fkhpvmwz4GYU3gWAmWHZ', 'XYZ100', '^NDX'],
    ['TSLA', 'Tesla', 'XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB', 'TSLA'],
    ['NVDA', 'NVIDIA', 'Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh', 'NVDA'],
    ['AAPL', 'Apple', 'XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp', 'AAPL'],
    ['MSFT', 'Microsoft', 'XspzcW1PRtgf6Wj92HCiZdjzKCyFekVD8P5Ueh3dRMX', 'MSFT'],
    ['GOOGL', 'Alphabet', 'XsCPL9dNWBMvFtTmwcCA5v3xWPSMEBCszbQdiLLq6aN', 'GOOGL'],
    ['AMZN', 'Amazon', 'Xs3eBt7uRfJX8QUs4suhyU8p2M6DoUDrJyWBa8LLZsg', 'AMZN'],
    ['META', 'Meta', 'Xsa62P5mvPszXL1krVUnU5ar38bBSVcWAB6fmPCo5Zu', 'META'],
    ['MSTR', 'Strategy', 'XsP7xzNPvEHS1m6qfanPUGjNmdnmsLKEoNAnHjdxxyZ', 'MSTR'],
    ['COIN', 'Coinbase', 'Xs7ZdzSHLU9ftNJsii5fCeJhoRWSC32SQGzGQtePxNu', 'COIN'],
    ['HOOD', 'Robinhood', 'XsvNBAYkrDRNhA7wPHQfX3ZUXZyZLdnCQDfHZ56bzpg', 'HOOD'],
    ['CRCL', 'Circle', 'XsueG8BtpquVJX9LVLLEGuViXUungE6WmK5YZ3p3bd1', 'CRCL'],
    ['PLTR', 'Palantir', 'XsoBhf2ufR8fTyNSjqfU71DYGaE6Z3SUGAidpzriAA4', 'PLTR'],
    ['GME', 'GameStop', 'Xsf9mBktVB9BSU5kf4nHxPq5hCBJ2j2ui3ecFGxPRGc', 'GME'],
    ['INTC', 'Intel', 'XshPgPdXFRWB8tP1j82rebb2Q9rPgGX37RuqzohmArM', 'INTC'],
  ].map(([s, name, mint, hl, ref]) => ({ s, name, mint, hl, ref })),
};

/* ---------------- MKT: the NYSE clock (regular session 09:30–16:00 New York) ---------------- */
window.MKT = (() => {
  const HOLIDAYS = new Set(['2026-01-01', '2026-01-19', '2026-02-16', '2026-04-03', '2026-05-25', '2026-06-19', '2026-07-03', '2026-09-07', '2026-11-26', '2026-12-25',
    '2027-01-01', '2027-01-18', '2027-02-15', '2027-03-26', '2027-05-31', '2027-06-18', '2027-07-05', '2027-09-06', '2027-11-25', '2027-12-24']);
  const EARLY = new Set(['2026-11-27', '2026-12-24', '2027-11-26']);          // 13:00 close
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short' });
  const parts = (d) => { const o = {}; for (const p of fmt.formatToParts(d)) o[p.type] = p.value; return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour, mi: +o.minute, s: +o.second, wd: o.weekday }; };
  const key = (p) => `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`;
  /** New York wall time -> Date */
  const ny = (y, m, d, h, mi) => { let t = Date.UTC(y, m - 1, d, h, mi) + 5 * 3600e3; for (let i = 0; i < 2; i++) { const p = parts(new Date(t)); t += (Date.UTC(y, m - 1, d, h, mi) - Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi)); } return new Date(t); };
  const tradingDay = (p) => p.wd !== 'Sat' && p.wd !== 'Sun' && !HOLIDAYS.has(key(p));
  const dayAt = (base, add) => parts(new Date(ny(base.y, base.m, base.d, 12, 0).getTime() + add * 86400e3));
  function session(now = new Date()) {
    const p = parts(now), min = p.h * 60 + p.mi, closeMin = EARLY.has(key(p)) ? 13 * 60 : 16 * 60;
    const today = tradingDay(p);
    let state = 'closed';
    if (today && min >= 570 && min < closeMin) state = 'regular';
    else if (today && min >= 240 && min < 570) state = 'pre';
    else if (today && min >= closeMin && min < 1200) state = 'post';
    else if (p.wd === 'Sat' || p.wd === 'Sun') state = 'weekend';
    else if (!today) state = 'holiday';
    let next = null;
    for (let i = (today && min < 570) ? 0 : 1; i < 10 && !next; i++) { const q = i ? dayAt(p, i) : p; if (tradingDay(q)) next = ny(q.y, q.m, q.d, 9, 30); }
    const closeAt = state === 'regular' ? ny(p.y, p.m, p.d, Math.floor(closeMin / 60), closeMin % 60) : null;
    const nextParts = next && parts(next);
    return { state, open: state === 'regular', next, closeAt, nextDay: nextParts && nextParts.wd, nextIsToday: nextParts && key(nextParts) === key(p) };
  }
  const span = (ms, secs = false) => { ms = Math.max(0, ms); const h = Math.floor(ms / 3600e3), m = Math.floor(ms / 60e3) % 60, s = Math.floor(ms / 1e3) % 60; return `${h} h ${String(m).padStart(2, '0')} m` + (secs ? ` ${String(s).padStart(2, '0')} s` : ''); };
  const clock = (ms) => { ms = Math.max(0, ms); const h = Math.floor(ms / 3600e3), m = Math.floor(ms / 60e3) % 60, s = Math.floor(ms / 1e3) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`; };
  const DAYS = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday' };
  const isTradingDay = (d) => tradingDay(parts(d));
  const closeMinOn = (d) => EARLY.has(key(parts(d))) ? 780 : 960;
  return { session, span, clock, parts, ny, DAYS, isTradingDay, closeMinOn, dayAt };
})();

/* ---------------- DATA: Solana (Jupiter) + Hyperliquid (HIP-3) + last close (/api/close) ---------------- */
window.DATA = (() => {
  const S = CONFIG.stocks, subs = [], st = { jup: null, hl: null, close: null, src: { jup: '', hl: '', close: '' }, at: 0, snap: false };
  const HL = 'https://api.hyperliquid.xyz/info';
  const post = (body) => fetch(HL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const timeout = (p, ms = 9000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);

  async function jup() {
    const r = await timeout(fetch('https://lite-api.jup.ag/price/v3?ids=' + S.map((x) => x.mint).join(',')));
    if (!r.ok) throw new Error(r.status);
    const j = await r.json(), out = {};
    for (const x of S) { const v = j[x.mint]; if (v && v.usdPrice) out[x.s] = { px: +v.usdPrice, ref: v.stockData ? +v.stockData.price : null, liq: +v.liquidity || 0 }; }
    if (!Object.keys(out).length) throw new Error('empty');
    return out;
  }
  let dexes = null;                                   // HIP-3 dexes that list our markets (found on first poll)
  async function hl() {
    if (!dexes) { const all = await timeout(post({ type: 'perpDexs' })); dexes = all.filter(Boolean).map((d) => d.name); }
    const want = new Set(S.map((x) => x.hl)), out = {}, seen = new Set();
    const res = await Promise.allSettled(dexes.map((d) => timeout(post({ type: 'metaAndAssetCtxs', dex: d })).then((m) => [d, m])));
    for (const r of res) {
      if (r.status !== 'fulfilled') continue;
      const [d, m] = r.value;
      m[0].universe.forEach((u, i) => {
        const n = u.name.split(':')[1] || u.name, c = m[1][i];
        if (!want.has(n) || u.isDelisted || !c || !c.markPx) return;
        const vol = +c.dayNtlVlm || 0;
        if (!out[n] || vol > out[n].vol) out[n] = { px: +c.markPx, oracle: +c.oraclePx, vol, dex: d, mkt: u.name };
        seen.add(d);
      });
    }
    if (!Object.keys(out).length) throw new Error('empty');
    dexes = [...seen];                                // poll only the dexes that matter from now on
    return out;
  }
  async function close() {
    const r = await timeout(fetch('/api/close', { cache: 'no-store' }), 8000);
    if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    if (!j || !j.q) throw new Error('bad');
    return j;                                          // { asOf, q: { SYM: { price, prev, time } } }
  }

  /** Build the rows the pages draw. mode 'gap' (Wall Street closed) or 'live' (open). */
  function rows(sess) {
    const live = sess.open, out = [];
    for (const x of S) {
      const j = st.jup && st.jup[x.s], h = st.hl && st.hl[x.hl], q = st.close && st.close.q && st.close.q[x.s];
      const hq = x.ref && st.close && st.close.q ? st.close.q[x.ref] : null;
      // reference: closed -> last regular close; open -> NYSE now
      let ref = null, refSrc = '';
      if (q) { ref = q.price; refSrc = 'NYSE'; }
      else if (j && j.ref) { ref = j.ref; refSrc = 'xStocks ref.'; }
      const hRef = x.ref ? (hq ? hq.price : null) : ref;
      const sol = j ? j.px : null, hlp = h ? h.px : null;
      const gS = sol && ref ? sol / ref - 1 : null, gH = hlp && hRef ? hlp / hRef - 1 : null;
      const gs = [gS, gH].filter((v) => v !== null && isFinite(v));
      const gap = gs.length ? gs.reduce((a, b) => a + b, 0) / gs.length : null;
      out.push({ ...x, ref, refSrc, hRef, prev: q ? q.prev : null, sol, hl: hlp, hlIndex: !!x.ref, hlMkt: h ? h.mkt : '', hlVol: h ? h.vol : 0, liq: j ? j.liq : 0,
        gS, gH, gap, implied: gap !== null && ref ? ref * (1 + gap) : null, apart: gS !== null && gH !== null ? Math.abs(gS - gH) * 1e4 : null, live });
    }
    return out;
  }
  const emit = () => { st.at = Date.now(); subs.forEach((f) => { try { f(st); } catch (e) { console.error(e); } }); };
  function useSnap() {
    const s = window.SNAP; if (!s) return;
    st.snap = true; st.snapAt = new Date(s.t);
    st.jup = {}; for (const [k, v] of Object.entries(s.jup)) st.jup[k] = { px: v[0], ref: v[1], liq: v[2] };
    st.hl = {}; for (const [k, v] of Object.entries(s.hl)) st.hl[k] = { px: v[1], oracle: v[2], vol: v[3], dex: v[0], mkt: v[0] + ':' + k };
    st.close = { asOf: s.t, q: {} }; for (const [k, v] of Object.entries(s.y)) st.close.q[k] = { price: v[0], prev: v[1], time: v[2] };
    st.src = { jup: 'snapshot', hl: 'snapshot', close: 'snapshot' };
  }
  async function poll(first) {
    const [a, b] = await Promise.allSettled([jup(), hl()]);
    if (a.status === 'fulfilled') { st.jup = a.value; st.src.jup = 'live'; } else if (!st.snap) st.src.jup = st.jup ? 'stale' : 'down';
    if (b.status === 'fulfilled') { st.hl = b.value; st.src.hl = 'live'; } else if (!st.snap) st.src.hl = st.hl ? 'stale' : 'down';
    if (a.status === 'fulfilled' || b.status === 'fulfilled') st.snap = false;
    else if (first && !st.jup && !st.hl) useSnap();
    emit();
  }
  async function pollClose() {
    try { st.close = await close(); if (!st.snap) st.src.close = 'live'; }
    catch (e) { if (!st.snap) st.src.close = st.close ? 'stale' : 'xstocks'; }
    emit();
  }
  let started = false;
  function start() {
    if (started) return; started = true;
    Promise.allSettled([pollClose(), poll(true)]);
    setInterval(() => { if (!document.hidden) poll(false); }, CONFIG.refreshMs);
    setInterval(() => { if (!document.hidden) pollClose(); }, CONFIG.closeMs);
  }
  /** 'live' | 'partial' | 'snapshot' | 'connecting' */
  const status = () => st.snap ? 'snapshot' : !st.at ? 'connecting' : (st.src.jup === 'live' && st.src.hl === 'live') ? 'live' : 'partial';
  return { start, rows, status, state: st, on: (f) => { subs.push(f); if (st.at) f(st); } };
})();

/* buy link: a CA ending in "pump" goes to pump.fun, anything else to Raydium LaunchLab */
CONFIG.buyUrl = () => !CONFIG.ca ? '' : /pump$/.test(CONFIG.ca) ? 'https://pump.fun/coin/' + CONFIG.ca : 'https://raydium.io/launchpad/token/?mint=' + CONFIG.ca;

/* ---------------- formatting ---------------- */
window.FX = {
  px: (n) => n === null || n === undefined || !isFinite(n) ? '—' : NN.num(n, n >= 1000 ? 1 : n < 10 ? 3 : 2),
  pct: (v, d = 2) => { if (v === null || v === undefined || !isFinite(v)) return '—'; const t = Math.abs(v * 100).toFixed(d); return (+t === 0 ? '' : v > 0 ? '+' : '−') + t + '%'; },
  bps: (v) => v === null || v === undefined || !isFinite(v) ? '—' : Math.round(v) + '',
  usd: (n) => n >= 1e9 ? '$' + (n / 1e9).toFixed(2) + ' B' : n >= 1e6 ? '$' + (n / 1e6).toFixed(1) + ' M' : n >= 1e3 ? '$' + Math.round(n / 1e3) + ' k' : '$' + Math.round(n),
  sign: (v) => v === null || !isFinite(v) || Math.abs(v) < 5e-5 ? 'flat' : v > 0 ? 'up' : 'dn',
};

/* ---------------- SNAPSHOT: shown only if every live source is unreachable (marked "Snapshot") ---------------- */
window.SNAP = {
  t: '2026-12-02T18:45:15Z',
  jup: { SPY: [739.7891, 740.27, 2855949], QQQ: [667.457, 667.83, 1558106], TSLA: [423.6089, 424.33, 2072035], NVDA: [152.9199, 152.785, 2938725], AAPL: [351.1369, 351.155, 600684], MSFT: [473.9582, 473.795, 567120], GOOGL: [292.5996, 293.05, 608560], AMZN: [260.9795, 261.89, 435515], META: [643.4931, 644.92, 701204], MSTR: [83.342, 83, 489833], HOOD: [75.4783, 75.275, 300319], CRCL: [50.2609, 50.19, 1522285], GME: [25.6016, 25.675, 468344], INTC: [61.1152, 61.095, 97329], COIN: [107.8338, 107.64, 301119], PLTR: [181.4274, 182.465, 233116] },
  hl: { SP500: ['xyz', 7412.7, 7414.2, 282152956], XYZ100: ['xyz', 27445, 27447, 383387758], TSLA: ['xyz', 424.28, 424.28, 24897498], NVDA: ['xyz', 152.84, 152.81, 201100351], HOOD: ['xyz', 75.121, 75.11, 2873827], INTC: ['xyz', 61.097, 61.085, 26524619], PLTR: ['xyz', 182.32, 182.35, 2164493], COIN: ['xyz', 107.72, 107.69, 2400660], META: ['xyz', 644.17, 644.02, 17956668], AAPL: ['xyz', 351.32, 351.45, 17354540], MSFT: ['xyz', 474.38, 474.37, 9202572], GOOGL: ['xyz', 292.93, 292.87, 64398079], AMZN: ['xyz', 261.61, 261.58, 135249981], MSTR: ['xyz', 83.1, 83.135, 7217758], CRCL: ['xyz', 50.286, 50.275, 20575221], GME: ['xyz', 25.612, 25.615, 704421] },
  y: { META: [643.995, 647.97, 1796237122], MSTR: [83.1, 85.39, 1796237124], QQQ: [668.07, 670.12335, 1796237122], PLTR: [182.38, 180.55, 1796237117], GOOGL: [292.825, 299.975, 1796237122], AAPL: [351.45, 351.19, 1796237120], SPY: [739.953, 739.05, 1796237123], MSFT: [474.415, 475.46, 1796237122], CRCL: [50.275, 49.52, 1796237113], NVDA: [152.8, 156.42, 1796237124], TSLA: [424.295, 424.46, 1796237122], AMZN: [261.57, 262.48, 1796237121], HOOD: [75.03, 73.83, 1796237123], COIN: [107.685, 109.59, 1796237116], GME: [25.625, 25.61, 1796237093], INTC: [61.079, 62.54, 1796237121] },
};

/* ---------------- HIST: the last sessions, scored (weekend table + forecast) ---------------- */
/* Row: [day, prevClose, open, refPrevClose, hl0900, hlEve, prevDay]. Real gap = open / prevClose − 1.
   Call at 09:00 ET = hl0900 / refPrevClose − 1. Call the evening before (20:00 ET) = hlEve / refPrevClose − 1. */
window.HIST = (() => {
  let data = null, src = '', pending = null;
  const fromSnap = () => {
    const s = window.SNAP_HIST, stocks = {};
    for (const [k, cells] of Object.entries(s.rows)) {
      stocks[k] = cells.map((c, i) => c && [s.year + '-' + s.days[i].slice(0, 2) + '-' + s.days[i].slice(2), 100, 100 * (1 + c[0] / 1e4), 100, 100 * (1 + c[1] / 1e4), c[2] === null ? null : 100 * (1 + c[2] / 1e4), s.year + '-' + s.prev[i].slice(0, 2) + '-' + s.prev[i].slice(2)]).filter(Boolean);
    }
    return { asOf: s.t, stocks };
  };
  function load() {
    if (pending) return pending;
    pending = fetch('/api/history').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((j) => { if (!j.stocks) throw new Error('bad'); data = j; src = 'live'; return { data, src }; })
      .catch(() => { data = fromSnap(); src = 'snapshot'; return { data, src }; });
    return pending;
  }
  /** One flat list of scored calls. */
  function calls(d = data) {
    const out = [];
    for (const [s, rows] of Object.entries(d.stocks)) for (const r of rows) {
      const [day, pc, op, rpc, h9, he, pd] = r;
      if (!pc || !op || !rpc || !h9) continue;
      out.push({ s, day, prevDay: pd, real: op / pc - 1, at9: h9 / rpc - 1, eve: he ? he / rpc - 1 : null, gapDays: (Date.parse(day) - Date.parse(pd)) / 864e5 });
    }
    return out;
  }
  const FLAT = 0.001;                                     // under 10 bps the open is called flat and not scored for direction
  const hit = (call, real) => Math.abs(real) < FLAT ? null : Math.sign(call) === Math.sign(real);
  function score(list) {
    const dir = list.map((c) => hit(c.at9, c.real)).filter((v) => v !== null), eve = list.filter((c) => c.eve !== null).map((c) => hit(c.eve, c.real)).filter((v) => v !== null);
    const miss = list.map((c) => Math.abs(c.at9 - c.real) * 1e4).sort((a, b) => a - b);
    return { n: list.length, dir: dir.length ? dir.filter(Boolean).length / dir.length : null, eve: eve.length ? eve.filter(Boolean).length / eve.length : null, miss: miss.length ? miss[Math.floor(miss.length / 2)] : null };
  }
  const days = (list) => [...new Set(list.map((c) => c.day))].sort();
  return { load, calls, score, hit, days, FLAT, get src() { return src; }, get data() { return data; } };
})();

/* history snapshot (real, taken 2 Dec 2026 21:24 UTC): per stock and session [real gap, call at 09:00 ET, call at 20:00 ET the evening before], in bps */
window.SNAP_HIST = {
  t: '2026-12-02T21:24:40Z', year: '2026',
  days: ['1118', '1119', '1120', '1123', '1124', '1125', '1127', '1130', '1201', '1202'],
  prev: ['1117', '1118', '1119', '1120', '1123', '1124', '1125', '1127', '1130', '1201'],
  rows: {
    SPY: [[13, 41, 76], [99, 109, 75], [-32, -69, -6], [500, 402, 239], [-99, -127, 35], [-217, -205, -27], [128, 151, 71], [48, 29, 58], [35, 38, 8], [-15, 20, -3]],
    QQQ: [[62, 75, 137], [176, 185, 143], [-96, -146, -41], [781, 637, 319], [-169, -224, 25], [-329, -324, -40], [186, 225, 71], [74, 54, 106], [49, 46, 4], [-68, -33, -11]],
    TSLA: [[135, 97, 119], [161, 217, 85], [-106, -263, -102], [836, 481, 453], [-44, -115, 70], [-368, -371, -31], [295, 265, 66], [375, 321, 137], [97, 68, -40], [-107, -66, -38]],
    NVDA: [[240, 272, 480], [130, 123, 64], [-169, -247, -75], [3307, 2713, 684], [-360, -523, 107], [-729, -643, -216], [174, 249, 127], [-211, -241, 65], [294, 369, -33], [-230, -139, -10]],
    AAPL: [[1, -19, -45], [13, 28, 64], [105, 4, 66], [155, 119, 145], [-29, -68, 15], [-17, -61, -6], [74, 87, 21], [14, -16, 15], [-85, -60, -1], [25, 44, 8]],
    MSFT: [[-15, -34, 78], [221, 159, 102], [-92, -204, -66], [445, 437, 249], [-48, -79, 6], [-220, -297, -23], [201, 185, 72], [23, -26, 78], [-60, -47, -24], [10, 57, 16]],
    GOOGL: [[91, 118, 129], [420, 409, 153], [67, -52, 32], [716, 607, 456], [-18, -83, 97], [-500, -517, -5], [221, 262, 103], [127, 154, 195], [4, -33, -13], [-52, 0, -74]],
    AMZN: [[74, 87, 84], [180, 158, 144], [-151, -227, -35], [545, 405, 362], [-121, -187, 64], [-363, -354, -29], [246, 266, 101], [101, 93, 140], [-175, -136, 43], [90, 115, 20]],
    META: [[20, -16, 64], [134, 137, 86], [-206, -347, -128], [551, 499, 276], [-136, -189, 37], [-245, -204, -46], [303, 304, 50], [30, 48, 80], [6, 26, -19], [53, 68, -1]],
    MSTR: [[-153, -87, 385], [310, 399, 219], [21, -190, -19], [1711, 1457, 708], [-256, -348, 65], [-420, -458, -12], [563, 542, 177], [-458, -350, 85], [693, 733, 427], [-206, -177, -112]],
    COIN: [[16, 31, 247], [356, 366, 192], [-183, -203, -118], [744, 787, 504], [-145, -312, 54], [-413, -352, -17], [464, 467, 220], [-97, -136, 132], [678, 716, 286], [-205, -120, -104]],
    HOOD: [[-20, 63, 314], [522, 445, 255], [-105, -207, -90], [1292, 962, 562], [-243, -327, 117], [-494, -455, -101], [493, 528, 212], [-20, -75, 153], [593, 663, 406], [-152, -92, -52]],
    CRCL: [[89, 67, 337], [407, 408, 163], [-97, -187, -91], [1518, 1155, 626], [-255, -298, 119], [-342, -430, -23], [413, 539, 96], [-193, -89, 175], [426, 645, 181], [-265, -205, -36]],
    PLTR: [[96, 68, 210], [253, 226, 193], [-259, -373, -140], [963, 774, 395], [-109, -286, 28], [-432, -458, -55], [385, 314, 37], [70, 51, 136], [140, 148, 131], [1, 0, 78]],
    GME: [[-43, -19, -28], [-11, -49, -32], [-30, -54, 56], [169, 210, 51], [33, 73, -19], [-76, -152, -37], [-89, -1, -69], [-76, -56, 6], [66, -13, -6], [-43, 12, 12]],
    INTC: [[40, 65, 272], [518, 444, 267], [-253, -426, -190], [1519, 1094, 704], [-396, -617, -109], [-509, -541, -65], [382, 453, 124], [122, 98, 200], [139, 185, -9], [-278, -288, -105]],
  },
};
