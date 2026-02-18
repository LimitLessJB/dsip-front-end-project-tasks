import React from "react";
import { Stock } from "../types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { GetTrackerDetailsResponse } from "@/types/tracker.types";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Button } from "./ui/button";
import { Icons } from "@/constants";

interface RightSidebarProps {
  stocks: Stock[];
  selectedStockId: string | null;
  selectedTracker: GetTrackerDetailsResponse | null;
  showDsipOnly: boolean;
  setShowDsipOnly: (show: boolean) => void;
  setShowSyncPopup: (show: boolean) => void;
}

export const RightSideBar: React.FC<RightSidebarProps> = ({
  stocks,
  selectedStockId,
  selectedTracker,
  showDsipOnly,
  setShowDsipOnly,
  setShowSyncPopup,
}) => {
  return (
    <ScrollArea className="flex-1 min-h-0 w-full">
      <div className="p-6 space-y-6 min-w-0">
        {selectedStockId &&
          (() => {
            const selectedStock = stocks.find((s) => s.id === selectedStockId);

            // Use tracker data from Redux (already retrieved at top level)
            const useApiData = selectedTracker !== null;
            const trackerData = useApiData ? selectedTracker?.tracker : null;

            // If neither hardcoded stock nor API data, return null
            if (!selectedStock && !useApiData) return null;

            // Calculate values from API data or hardcoded stock
            let sipQuantity = 0;
            let deployedAmount = 0;
            let manualInvested = 0;
            let currentPrice = 0;
            let history: any[] = [];

            if (useApiData && trackerData) {
              // Use API data
              sipQuantity =
                selectedTracker?.recentExecutions.reduce(
                  (acc, curr) =>
                    acc + curr.executedAmount / (curr.executionPrice || 1),
                  0,
                ) || 0;

              // Use toggle to select between base and DSIP metrics
              deployedAmount = showDsipOnly
                ? trackerData.dsip_total_capital_invested_so_far || 0
                : trackerData.total_capital_invested_so_far || 0;

              manualInvested = 0; // API doesn't have manual holdings
              currentPrice = trackerData.currentPrice || 0;
              history = selectedTracker?.recentExecutions || [];
            } else if (selectedStock) {
              // Use hardcoded stock data
              sipQuantity = selectedStock.history.reduce(
                (acc, curr) => acc + curr.amount / curr.price,
                0,
              );
              deployedAmount = selectedStock.deployedAmount;
              manualInvested =
                selectedStock.quantityOwned * selectedStock.averagePriceOwned;
              currentPrice = selectedStock.currentPrice;
              history = selectedStock.history;
            }

            // Conditional Logic based on Toggle
            const totalInvestedStock = showDsipOnly
              ? deployedAmount
              : manualInvested + deployedAmount;

            const relevantShares = showDsipOnly
              ? sipQuantity
              : (selectedStock?.quantityOwned || 0) + sipQuantity;

            const currentValueStock = useApiData
              ? showDsipOnly
                ? trackerData?.dsip_total_market_value || 0
                : trackerData?.total_market_value || 0
              : relevantShares * currentPrice;
            const totalPLStock = currentValueStock - totalInvestedStock;
            const isProfitStock = totalPLStock >= 0;

            return (
              <>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold tracking-tight">
                      Investment
                    </h3>
                    <p className="text-sm text-muted-foreground">Performance</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Label
                      htmlFor="dsip-toggle"
                      className="text-[10px] uppercase font-bold text-muted-foreground"
                    >
                      DSIP Only
                    </Label>
                    <Switch
                      id="dsip-toggle"
                      checked={showDsipOnly}
                      onCheckedChange={setShowDsipOnly}
                      className="scale-75"
                    />
                  </div>
                </div>

                {/* Sync Button */}
                {!showDsipOnly && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSyncPopup(true)}
                    className="w-full h-8 text-xs bg-background hover:bg-muted border-dashed mb-2"
                  >
                    <Icons.Refresh className="mr-2 w-3.5 h-3.5" /> Sync
                    Portfolio
                  </Button>
                )}

                <div className="grid gap-4">
                  <div className="p-4 rounded-xl bg-card border shadow-sm space-y-3">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        {showDsipOnly ? "DSIP Invested" : "Total Invested"}
                      </span>
                    </div>
                    <div className="text-2xl font-bold">
                      $
                      {totalInvestedStock.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-card border shadow-sm space-y-3">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Current Value
                      </span>
                      {isProfitStock ? (
                        <Icons.ArrowUp className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Icons.ArrowDown className="w-4 h-4 text-red-500" />
                      )}
                    </div>

                    <div className="text-2xl font-bold">
                      $
                      {currentValueStock.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                  </div>

                  <div
                    className={cn(
                      "p-4 rounded-xl border shadow-sm space-y-1",
                      isProfitStock
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                        : "bg-red-500/10 border-red-500/20 text-red-700 dark:text-red-400",
                    )}
                  >
                    <span className="text-xs font-semibold opacity-80 uppercase tracking-wider">
                      Total P&L
                    </span>
                    <div className="text-3xl font-black tracking-tight">
                      {isProfitStock ? "+" : ""}$
                      {totalPLStock.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-8">
                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    Recent History
                  </h4>
                  <div className="space-y-2">
                    {(() => {
                      if (history.length === 0) {
                        return (
                          <p className="text-xs text-muted-foreground italic">
                            No transactions recorded yet.
                          </p>
                        );
                      }

                      // Sort and slice history
                      const sortedHistory = [...history]
                        .sort((a, b) => {
                          const dateA = useApiData
                            ? new Date(a.createdAt).getTime()
                            : new Date(a.date).getTime();
                          const dateB = useApiData
                            ? new Date(b.createdAt).getTime()
                            : new Date(b.date).getTime();
                          return dateB - dateA;
                        })
                        .slice(0, 15);

                      return sortedHistory.map((tx, i) => {
                        // Handle both API format and hardcoded format
                        const date = useApiData ? tx.createdAt : tx.date;
                        const amount = useApiData
                          ? tx.executedAmount
                          : tx.amount;

                        return (
                          <div
                            key={i}
                            className="flex justify-between items-center p-3 border rounded-xl bg-card text-sm shadow-sm transition-colors hover:bg-accent/50"
                          >
                            <div className="flex flex-col gap-0.5">
                              <span className="text-xs font-semibold text-muted-foreground">
                                {new Date(date).toLocaleDateString()}
                              </span>
                            </div>
                            <span className="font-mono font-bold">
                              ${amount.toLocaleString()}
                            </span>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              </>
            );
          })()}
      </div>
    </ScrollArea>
  );
};
