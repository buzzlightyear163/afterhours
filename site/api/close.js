// GET /api/close — last regular-session NYSE price per stock (the close once the bell has rung), from Yahoo Finance.
const { STOCKS, spark, send } = require('./_lib');

module.exports = async (req, res) => {
  try {
    const syms = [...STOCKS.map((x) => x.s), ...STOCKS.filter((x) => x.ref).map((x) => x.ref)];
    const q = await spark(syms);
    if (!Object.keys(q).length) throw new Error('no quotes');
    const any = q.SPY || Object.values(q)[0];
    send(res, 200, { asOf: new Date().toISOString(), source: 'Yahoo Finance (regular session)', period: any.period || null, q }, 's-maxage=30, stale-while-revalidate=300');
  } catch (e) {
    send(res, 502, { error: String(e.message || e) }, 'no-store');
  }
};
