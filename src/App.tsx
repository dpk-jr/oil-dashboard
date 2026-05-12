import { useCallback } from "react";
import Header from "./components/Header";
import TickerStrip from "./components/TickerStrip";
import PriceChart from "./components/PriceChart";
import StatsCards from "./components/StatsCards";
import OrderBook from "./components/OrderBook";
import RecentTrades from "./components/RecentTrades";
import NewsPanel from "./components/NewsPanel";
import MarketSentiment from "./components/MarketSentiment";
import SupplyDemand from "./components/SupplyDemand";
import EconomicCalendar from "./components/EconomicCalendar";
import CommandPalette from "./components/CommandPalette";
import MarketSelector from "./components/MarketSelector";
import PriceAlerts from "./components/PriceAlerts";
import PaperTrading from "./components/PaperTrading";
import CrackSpread from "./components/CrackSpread";
import EquityHeatmap from "./components/EquityHeatmap";
import RefinedProducts from "./components/RefinedProducts";
import GeopoliticsMap from "./components/GeopoliticsMap";
import GulfWeather from "./components/GulfWeather";
import { MarketProvider, useMarket } from "./lib/store";
import { useHotkey } from "./lib/hooks";

function AppShell() {
  const { setCommandOpen } = useMarket();

  const openPalette = useCallback(
    (e: KeyboardEvent) => {
      e.preventDefault();
      setCommandOpen(true);
    },
    [setCommandOpen]
  );
  useHotkey({ key: "k", meta: true, ctrl: true }, openPalette);

  return (
    <div className="min-h-screen">
      <Header />
      <TickerStrip />

      <main className="mx-auto w-full max-w-[1600px] px-4 py-5">
        {/* Row: stats across full width */}
        <StatsCards />

        {/* Row: instruments · chart · orderbook/trades */}
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-2">
            <MarketSelector />
          </div>
          <div className="xl:col-span-7">
            <PriceChart />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:col-span-3 xl:grid-cols-1">
            <OrderBook />
            <RecentTrades />
          </div>
        </div>

        {/* Row: paper trading · alerts · refined products */}
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-5">
            <PaperTrading />
          </div>
          <div className="xl:col-span-4">
            <PriceAlerts />
          </div>
          <div className="xl:col-span-3">
            <RefinedProducts />
          </div>
        </div>

        {/* Row: sentiment · supply/demand · crack spreads */}
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-4">
            <MarketSentiment />
          </div>
          <div className="xl:col-span-4">
            <SupplyDemand />
          </div>
          <div className="xl:col-span-4">
            <CrackSpread />
          </div>
        </div>

        {/* Row: geopolitics · gulf weather · news */}
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-5">
            <GeopoliticsMap />
          </div>
          <div className="xl:col-span-3">
            <GulfWeather />
          </div>
          <div className="xl:col-span-4">
            <NewsPanel />
          </div>
        </div>

        {/* Row: equity heatmap */}
        <div className="mt-4 grid grid-cols-1 gap-4">
          <EquityHeatmap />
        </div>

        {/* Row: calendar */}
        <div className="mt-4 grid grid-cols-1 gap-4">
          <EconomicCalendar />
        </div>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-[11px] text-fg-dim">
          <div>
            Crude Terminal · Data is simulated for demo purposes · Not
            investment advice
          </div>
          <div className="flex items-center gap-3">
            <span>v0.2.0</span>
            <span>React · Recharts · Tailwind</span>
          </div>
        </footer>
      </main>

      <CommandPalette />
    </div>
  );
}

export default function App() {
  return (
    <MarketProvider>
      <AppShell />
    </MarketProvider>
  );
}
