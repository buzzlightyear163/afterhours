Kategori: Verktyg och checkers (premium-tech, snabbt läge)
Tagline: Solana prices the open first.
Plattform: pump.fun
CA: H7eodug18o9Kxnj4vbCU3tYdjiRTPkD5cDJhaZqGpump   Sajt: https://afterhours-coral-seven.vercel.app   Domän: afterhours.trade (förslag, ej köpt)   X: @AfterhoursTerm (förslag)

# AFTERHOURS

En terminal som visar var amerikanska aktier öppnar innan börsen gör det. Tokeniserade aktier på Solana (xStocks) och aktie-perps på Hyperliquid (HIP-3) handlas dygnet runt. Sajten läser båda mot senaste NYSE-stängningen och visar implicit öppning, gap och hur långt de två är isär.

Tema: `lunar` (grafit och silver, bara upp/ner har färg) · Typsnitt: Schibsted Grotesk + Geist Mono · Mall: nattnät (premium-tech)

## Vad som är riktigt / larp
| Del | Status |
|---|---|
| Gap-listan (heron) och terminalen | Riktigt: Jupiter price API v3, Hyperliquid info API (HIP-3), senaste stängning via `/api/close` (Yahoo). Uppdateras var 15:e sekund i webbläsaren |
| NYSE-klocka och nedräkning | Riktigt, med helgdagar och halvdagar 2026–2027 |
| Helgtabellen och träffsäkerheten | Riktigt (backtest): Hyperliquids pris 09:00 ET och 20:00 ET kvällen före mot den riktiga öppningen, senaste 30 sessionerna (`/api/history`) |
| Overnight tape och delningskort | Riktigt: Hyperliquid 15-minutersljus, kortet ritas i webbläsaren |
| Prognos-flödet (auto-post till X 09:00 ET) och modell v1 | Preview, märkt på sajten |

Pyth Hermes kräver numera nyckel för aktiekurser, därför tas stängningen från Yahoo. Om `/api/close` inte svarar används xStocks referenskurs från Jupiter. Svarar ingenting visas en märkt snapshot.

## Fyll i vid launch
- `site/project.js`: `ca` (CA som slutar på `pump` ger köp-knapp till pump.fun), `x` (X-länken), `site` (domänen), vid behov `fees` (fördelningen som visas).
- `site/index.src.html`, `app.src.html`, `docs.src.html`: byt `og:image` till full adress (`https://<domän>/og.png`) när domänen är klar.
- Kör `python3 build.py site` efter ändringar i `*.src.html`, `project.js` eller CSS (Claude gör det).

## Kolla efter deploy
- Typsnitten laddar (Schibsted Grotesk i rubrikerna).
- Lampan säger Live (inte Snapshot) och listan fylls.
- `/api/close`, `/api/history` och `/api/board` svarar med JSON.
- og-bilden syns när länken klistras in i X.

## Filer
| Fil | Vad |
|---|---|
| `site/index.html` | Startsidan (gap-listan, så läses gapet, helgtabellen, prognosen, token) |
| `site/app.html` | Terminalen |
| `site/docs.html` | Metod, källor, scoring, API, token, risker |
| `site/api/*.js` | Vercel-funktioner: `close`, `history`, `board` |
| `site/project.js` | CONFIG, NYSE-klockan, datakopplingen och snapshots |
| `grafik/` | pfp, banner, launch, og, favicon (Delta-märket), X-profil-preview och `x-kit.md`. Källan är `grafik/kit/cfg.json` (grafikkit) |

Vercel: Framework **Other**, Root Directory **site**, inget build-kommando.
