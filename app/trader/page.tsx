"use client";

import { TradingProvider } from "@/context/TradingContext";
import PortfolioBar from "@/components/trader/PortfolioBar";
import Watchlist from "@/components/trader/Watchlist";
import ChartArea from "@/components/trader/ChartArea";
import OrderPanel from "@/components/trader/OrderPanel";
import TradesTable from "@/components/trader/TradesTable";
import DevControlPanel from "@/components/trader/DevControlPanel";

export default function TraderPage() {
  return (
    <TradingProvider>
      <div className="flex flex-col h-screen bg-[#07111e] overflow-hidden">
        <PortfolioBar />
        <div className="flex flex-1 overflow-hidden">
          <Watchlist />
          <div className="flex flex-col flex-1 overflow-hidden">
            <div className="flex flex-1 overflow-hidden">
              <ChartArea />
              <OrderPanel />
            </div>
            <TradesTable />
          </div>
        </div>
      </div>
      <DevControlPanel />
    </TradingProvider>
  );
}
