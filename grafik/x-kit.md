# AFTERHOURS · X-kit

Konto med X Premium. Texterna är på engelska. Inga inlägg före launch.

## Namn, ticker, handle och domän
- **Nuvarande:** AFTERHOURS ($AFTERHOURS) – Solana prices the open first.
- Alternativ: SUNDAY ($SUNDAY) – Monday opens on Sunday. · PREOPEN ($PREOPEN) – See the open before it opens. · IMPLIED ($IMPLIED) – Where the bell will ring.
- **Handle:** @AfterhoursTerm (terminal-känsla) · @AfterhoursSol · @useafterhours · @AfterhoursHQ
- **Domän:** afterhours.trade (ledig 2 dec) · afterhours.markets (ledig) · afterhoursterminal.fun (ledig) · getafterhours.fun (ledig). afterhours.fun är upptagen.
- **Visningsnamn:** AFTERHOURS

## Kärnmening
$AFTERHOURS is a terminal that shows where US stocks will open, read from Solana xStocks and Hyperliquid stock perps while Wall Street is closed.

## Bio
Manifest (148 tecken)
```text
Wall Street sleeps. Solana doesn't. Live implied opens for 16 US stocks from Solana xStocks and Hyperliquid perps, read against the last NYSE close.
```
Överblick (142 tecken)
```text
Where US stocks will open, hours before the bell.
· gap board: 16 stocks, live
· weekend calls vs the real open
· every call scored · free API
```
Webbplats: afterhours.trade (fylls i när launch-inlägget postas) · Plats: `New York · before 09:30 ET`

## Launch-inlägget (~1 330 tecken, vecket efter länken)
Bifoga `grafik/launch.png`. Fyll i `[X]` från "Measured here" på sajten precis innan du postar.
```text
Wall Street closes Friday at 16:00 ET and doesn't open again until Monday 09:30.

Solana and Hyperliquid never close. Tokenized stocks and stock perps trade all weekend.

AFTERHOURS reads both against the last close and shows where every stock opens. Live:
afterhours.trade

The gap board
→ 16 US stocks: SPY, QQQ, TSLA, NVDA, MSTR, COIN, HOOD and more
→ the xStock price on Solana, the HIP-3 mark on Hyperliquid, the last NYSE close
→ implied open, implied gap, and how far the two venues disagree in bps
→ re-read every 15 seconds

Called on Sunday night
→ every weekend, what Hyperliquid said at 20:00 ET Sunday and at 09:00 Monday, next to the real opening gap
→ on Mon 23 Nov NVDA opened +33.07%. Hyperliquid had +27.13% at 09:00, half an hour before the opening bell

Scored at the bell
→ the 09:00 ET call is scored against the real open, every stock, every session, nothing filtered
→ direction called right: [X]% over the last [X] sessions

The terminal
→ all 16 stocks, the overnight tape and a card to share the gap
→ the whole board as free JSON at /api/board

Why now: tokenized stock volume on Solana went from $775M to almost $23B this year, and Hyperliquid traders are moving from alts into stocks.

Open the board on a Sunday night and read Monday before Monday.

Solana prices the open first.
```
Svar 1 – direkt under:
```text
CA: H7eodug18o9Kxnj4vbCU3tYdjiRTPkD5cDJhaZqGpump

The only CA for AFTERHOURS.
```

## Efter launch
1. Första timmarna – CA och kärnan (250 tecken)
```text
AFTERHOURS shows where US stocks open before NYSE does: Solana xStocks and Hyperliquid stock perps, read against the last close. 16 stocks, live, every call scored at the bell.

CA: H7eodug18o9Kxnj4vbCU3tYdjiRTPkD5cDJhaZqGpump
afterhours.trade
```
2. Dag 1–2 – terminalen och venue split (~820 tecken). Bifoga en skärmdump av terminalen eller ett delningskort.
```text
Solana and Hyperliquid don't always agree on what a stock is worth at 3 am.

The terminal prints the split. Every row shows the xStock on Solana and the HIP-3 perp on Hyperliquid, each against the last NYSE close, and the distance between them in bps.

A wide split is a signal, not an error: different traders, different books, funding on the perp side, thin liquidity at night. The closer it gets to 09:30, the more the two pull together.

In the terminal
→ sort all 16 stocks by implied gap or by how far apart the venues are
→ click a row for its overnight tape: 48 hours of Hyperliquid, with the NYSE sessions shaded and the Solana price on top
→ download the gap as a 1200×630 card, or post it straight to X

Try it: open the terminal tonight and click the stock with the widest split.

afterhours.trade/app
```
3. Dag 2–3 – milstolpe och narrativ (~490 tecken). Fyll i eller stryk första raden.
```text
[X] holders.

Stocks went 24/7 the day they went on-chain. The exchange still opens at 09:30.

AFTERHOURS lives in the hours in between: 17.5 of them on a weekday, 65.5 over a weekend. That is where the gap forms, and that is where it can be read.

Every call it makes is scored in public against the real open. No cherry-picking: every stock, every session, misses included.

Next: the 09:00 ET call posted here every trading day, half an hour before the bell.

Solana prices the open first.
```
