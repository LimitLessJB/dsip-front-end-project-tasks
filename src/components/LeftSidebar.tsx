import React, { useState } from "react";
import { Stock, AppView } from "../types";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Icons } from "../constants";
import { cn } from "@/lib/utils";

interface LeftSidebarProps {
  stocks: Stock[];
  activeView: AppView;
  selectedStockId: string | null;
  onSelectStock: (id: string) => void;
  onCreateNew: () => void;
}

const LeftSidebar: React.FC<LeftSidebarProps> = ({
  stocks,
  activeView,
  selectedStockId,
  onSelectStock,
  onCreateNew,
}) => {
  const [searchQuery, setSearchQuery] = useState("");

  // Filter stocks based on search query
  const filteredStocks = stocks.filter((stock) =>
    stock.symbol.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <aside className="w-full h-full flex flex-col bg-background">
      {/* Search */}
      <div className="p-4 pb-2">
        <Input
          type="text"
          placeholder="Search stocks (e.g., AMZN)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="h-8 text-xs"
        />
      </div>

      {/* Active Instances List */}
      <ScrollArea className="flex-1">
        <div className="border border-border rounded-md m-4 mt-0">
          <div className="p-2 space-y-1">
            {/* Add stock engine - inside list */}
            <Button
              variant="default"
              size="sm"
              className="w-full justify-start gap-2 h-9 mb-1"
              onClick={onCreateNew}
            >
              <Icons.Plus className="h-4 w-4" />
              Add stock engine
            </Button>

            {filteredStocks.length === 0 ? (
              <div className="text-center p-8 border border-dashed rounded-md">
                <p className="text-sm text-muted-foreground font-medium">
                  {searchQuery
                    ? "No stock engines found"
                    : "No active stock engines"}
                </p>
              </div>
            ) : (
              filteredStocks.map((stock) => {
                const isActive =
                  activeView === "STOCK_DETAILS" &&
                  selectedStockId === stock.id;
                const isProfit = stock.netProfitPercentage
                  ? stock.netProfitPercentage >= 0
                  : false;

                return (
                  <button
                    key={stock.id}
                    onClick={() => onSelectStock(stock.id)}
                    className={cn(
                      "w-full p-3 rounded-md text-left border transition-all hover:bg-accent hover:text-accent-foreground group",
                      isActive
                        ? "bg-accent text-accent-foreground border-border" // Shadcn active state style
                        : "bg-transparent border-transparent",
                    )}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-semibold text-sm">
                        {stock.symbol}
                      </span>
                      {stock.isPaused && (
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-amber-400"
                          title="Paused"
                        />
                      )}
                    </div>

                    <div className="flex justify-between items-end">
                      <div>
                        <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider block">
                          Invested
                        </span>
                        <span className="text-xs font-mono font-medium">
                          ${stock.deployedAmount.toLocaleString()}
                        </span>
                      </div>
                      <span
                        className={cn(
                          "text-[10px] font-bold px-1.5 py-0.5 rounded-sm",
                          isProfit
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "bg-red-500/10 text-red-600 dark:text-red-400",
                        )}
                      >
                        {isProfit ? "+" : ""}
                        {stock.netProfitPercentage?.toFixed(1)}%
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </ScrollArea>
    </aside>
  );
};

export default LeftSidebar;
