# Crude Terminal — Oil Price Dashboard

A professional, dark-themed trading-style dashboard for crude oil, built with **React + Vite + TypeScript + Tailwind + Recharts**. Runs instantly with zero API keys — a deterministic mock layer simulates live prices, trades, and news. Replace one module to wire real data.

## Highlights in v0.2

- **Live ticking** for every instrument (WTI, Brent, Dubai, WCS, Natural Gas, RBOB, Heating Oil) with a single global interval, pause/resume.
- **Multi-instrument switching** with per-instrument tick-size formatting — prices render as `$82.45` for crude and `$2.3150` for NG without special-casing each widget.
- **Persistent UI state** via `localStorage`: instrument, timeframe, live toggle, watchlist, alerts, paper-trading balance/positions, order history.
- **Command palette** (`Cmd/Ctrl+K`) with fuzzy search across markets, news, and actions (toggle live, reset paper, open story).
- **Paper trading** with margin check, average-price/realized/unrealized P&L, and a full order ticket + position blotter.
- **Price alerts** with above/below direction, crossing detection, live distance, and badge count in the header.

## Features

### Price & markets
- **Price Chart** (`PriceChart`): live-tail candle-to-area, SMA 20/50 toggle, Bollinger Bands (20, 2) toggle, CSV export, pause/resume, fullscreen stub.
- **Market Selector** (`MarketSelector`): full instrument list with live price, % change, and one-click watchlist stars.
- **Order Book** (`OrderBook`): bid/ask depth bars with `×1 · ×5 · ×10 · ×50` price grouping, spread row (absolute + bps), and liquidity imbalance bar.
- **Recent Trades** (`RecentTrades`): live tape, side-colored.
- **Refined Products** (`RefinedProducts`): quick-switch strip for RBOB, Heating Oil, Nat Gas.

### Market cap metrics
- **Stats** (`StatsCards`): Market Cap (price × circulating), FDV (price × proven reserves), 24h Volume, 24h Change, Open Interest, Circulating Supply.

### Sentiment & structure
- **Market Sentiment** (`MarketSentiment`): Fear & Greed gauge, live RSI(14), SMA trend signal, momentum, long/short positioning bar.
- **Crack Spreads** (`CrackSpread`): WTI 3-2-1, Brent 3-2-1, Gasoil–Brent, Jet–Brent, HSFO–Brent with magnitude bar and 1d change.

### Fundamentals
- **Supply & Demand** (`SupplyDemand`): global supply/demand, balance bar (oversupply/deficit), supply share by region (OPEC+/US/Russia/Other), inventory Δ, US SPR, rig count.
- **Equity Heatmap** (`EquityHeatmap`): 18 energy names across Integrated / E&P / Services / Midstream / Refining, color-scaled by daily change.

### Risk & macro
- **Geopolitics Map** (`GeopoliticsMap`): stylized SVG world with risk pins sized by score, plus a sorted risk list (Iran, Red Sea, Russia/Ukraine, Venezuela, Libya, US Gulf).
- **Gulf of Mexico Watch** (`GulfWeather`): active storms (with Saffir–Simpson category), shut-in oil/gas %, platforms monitored.
- **Economic Calendar** (`EconomicCalendar`): next 72h events with country flags, impact dots, forecast/previous.
- **News Panel** (`NewsPanel`): filtered by OPEC / US / Geopolitics / Inventory / Demand / Macro with sentiment dots and real source URLs.

### Utilities
- **Ticker strip** marquee across the top (energies + equities + macro).
- **Paper Trading** (`PaperTrading`): order ticket, position blotter, order history, reset button.
- **Price Alerts** (`PriceAlerts`): live distance %, badge in header, trigger log.
- **Command Palette** (`CommandPalette`): `Cmd/Ctrl+K`, keyboard navigation.

## Bug fixes from v0.1

- `OrderBook` price **grouping** buttons now actually change the ladder.
- `MarketSentiment` MA lines no longer always say "Above price"; they derive from live closes.
- `StatsCards` progress bar formula fixed; price is now live, not hardcoded.
- `SupplyDemand` balance bar renders on both sides of the midpoint (was translating off-screen in deficit).
- News links open real sources in a new tab (`target="_blank" rel="noreferrer noopener"`), not `"#"`.
- Header nav is click-able with local active state.
- Price chart no longer clamps every instrument at `$30` (broke NG/RBOB) and removes the barrel-only volume label.
- Removed stale MID constant that leaked into `OrderBook` and `RecentTrades`.

## Running locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build
npm run preview    # preview the build
```

## Project structure

```
src/
  components/
    Header.tsx              TickerStrip.tsx
    PriceChart.tsx          StatsCards.tsx
    OrderBook.tsx           RecentTrades.tsx
    MarketSelector.tsx      RefinedProducts.tsx
    PaperTrading.tsx        PriceAlerts.tsx
    CommandPalette.tsx
    MarketSentiment.tsx     SupplyDemand.tsx
    CrackSpread.tsx         EquityHeatmap.tsx
    GeopoliticsMap.tsx      GulfWeather.tsx
    NewsPanel.tsx           EconomicCalendar.tsx
  lib/
    store.tsx          # MarketProvider: prices, watchlist, alerts, paper trading
    mock.ts            # instruments, candles, news, calendar, cracks, equities, storms
    indicators.ts      # sma / ema / rsi / bollingerBands / vwap
    hooks.ts           # useLocalStorage, useInterval, useHotkey, usePrevious
    utils.ts           # formatters, clamp, mulberry32, hashString, downloadCSV
  App.tsx              # Layout + Cmd/Ctrl+K shortcut
  main.tsx
  index.css
```

## Swapping in real data

Each widget reads from `src/lib/mock.ts` or the `MarketProvider`. To wire real APIs:

- Replace `generateCandles` with a fetcher keyed by `(instrument, timeframe)`.
- Replace `generateOrderBook` / `generateTrades` with a broker WebSocket, preserving the `OrderBookRow` / `Trade` types.
- Point the `ticking engine` in `MarketProvider` at a real price stream (remove the `setInterval` in favor of `onmessage`).
- Swap `newsItems`, `calendarEvents`, `crackSpreads`, `equities`, `geopoliticalEvents`, `storms` with adapters from real sources.

Suggested providers:

- Prices / candles: EIA, CME, Polygon.io, TwelveData, Alpha Vantage
- Order book / trades: broker WebSocket (IBKR, CQG, Tradovate)
- News: NewsAPI, Benzinga, Refinitiv, RSS (Reuters, Bloomberg, OilPrice.com)
- Fundamentals: EIA WPSR, OPEC MOMR, Baker Hughes rig count
- Calendar: TradingEconomics, ForexFactory, Investing.com
- Storms: NOAA National Hurricane Center, BSEE shut-in reports
- Geopolitics: ACLED, Kpler, Vortexa

## Roadmap

- Candlestick chart with drawing tools (TradingView lightweight-charts).
- WebSocket wiring with throttled repaints for sub-second tape.
- Cross-instrument spread charts (WTI–Brent, time spreads).
- Alerts engine: browser notifications + sound, webhook out.
- COT (Commitments of Traders) panel: managed money vs commercials.
- Freight & refinery: BDTI, refinery utilization, crack margins.
- Light theme, keyboard-first workflow, i18n, full a11y pass.

## License

MIT.
