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

export default function App() {
  return (
    <div className="min-h-screen">
      <Header />
      <TickerStrip />

      <main className="mx-auto w-full max-w-[1600px] px-4 py-5">
        {/* Stats row */}
        <StatsCards />

        {/* Chart + Orderbook/Trades row */}
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <PriceChart />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:col-span-4 xl:grid-cols-1">
            <OrderBook />
            <RecentTrades />
          </div>
        </div>

        {/* Supply / Sentiment / News row */}
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-4">
            <SupplyDemand />
          </div>
          <div className="xl:col-span-4">
            <MarketSentiment />
          </div>
          <div className="xl:col-span-4">
            <NewsPanel />
          </div>
        </div>

        {/* Calendar row */}
        <div className="mt-4 grid grid-cols-1 gap-4">
          <EconomicCalendar />
        </div>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-[11px] text-fg-dim">
          <div>
            Crude Terminal · Data is simulated for demo purposes · Not investment advice
          </div>
          <div className="flex items-center gap-3">
            <span>v0.1.0</span>
            <span>Built with React + Recharts</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
