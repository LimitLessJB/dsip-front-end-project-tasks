import React, { useState } from "react";
import { AppView, Stock } from "../types";
import { Icons } from "../constants";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/components/theme-provider";
import { ChevronDown, LogOut, Moon, Sun } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { logout } from "../store/slices/authSlice";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { syncTrackerData } from "../lib/api.fetcher";
import { fetchTrackerDetails } from "../store/slices/trackersSlice";
import { useToast } from "@/hooks/use-toast";
import MobileStockSearch from "./MobileStockSearch";

interface MainLayoutProps {
  children: React.ReactNode;
  stocks: Stock[];
  activeView: AppView;
  selectedStockId: string | null;
  onSelectStock: (id: string) => void;
  onCreateNew: () => void;
  onUpdateStock: (stock: Stock) => void;
  headerTitle?: string;
  headerSubtitle?: string;
  headerAction?: React.ReactNode;
  showDsipOnly: boolean;
  setShowDsipOnly: (show: boolean) => void;
  /** When provided, sync popup is controlled by parent (e.g. for RightSideBar in App) */
  showSyncPopup?: boolean;
  setShowSyncPopup?: (show: boolean) => void;
}

const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  stocks,
  activeView,
  selectedStockId,
  onSelectStock,
  onCreateNew,

  headerTitle,
  headerSubtitle,
  headerAction,
  showSyncPopup: showSyncPopupProp,
  setShowSyncPopup: setShowSyncPopupProp,
}) => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { theme, setTheme } = useTheme();

  // Get tracker data from Redux (must be at top level, not inside callback)
  const { selectedTracker } = useAppSelector((state) => state.trackers);

  const handleLogout = () => {
    dispatch(logout());
  };

  // Sync Feature State (use lifted state from parent when provided)
  const [showSyncPopupLocal, setShowSyncPopupLocal] = useState(false);
  const showSyncPopup =
    showSyncPopupProp !== undefined ? showSyncPopupProp : showSyncPopupLocal;
  const setShowSyncPopup = setShowSyncPopupProp ?? setShowSyncPopupLocal;
  const [syncForm, setSyncForm] = useState({
    totalInvested: "",
    totalShares: "",
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSync = async () => {
    const userInvested = Number(syncForm.totalInvested);
    const userShares = Number(syncForm.totalShares);

    if (!userInvested || !userShares) {
      return;
    }

    // Get tracker ID from Redux state
    const trackerId = selectedTracker?.tracker?.trackerId;

    if (!trackerId) {
      setSyncError("No tracker selected. Please select a tracker first.");
      return;
    }

    setIsSyncing(true);
    setSyncError(null);

    try {
      // Call the sync API
      const result = await syncTrackerData({
        tracker_id: trackerId,
        current_total_shares: userShares,
        current_total_invested_amount: userInvested,
        reason: "Manual sync from broker statement", // Hardcoded reason
      });

      if (result.success) {
        // Show success toast
        toast({
          title: "Sync Successful",
          description: result.message,
          variant: "default",
        });

        // Refresh tracker details to get updated data
        dispatch(fetchTrackerDetails(trackerId));

        // Close popup and reset form
        setShowSyncPopup(false);
        setSyncForm({ totalInvested: "", totalShares: "" });
      } else {
        setSyncError(result.message || "Sync failed");
        toast({
          title: "Sync Failed",
          description: result.message || "Unable to sync portfolio data",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      const errorMessage = error.message || "Failed to sync portfolio data";
      setSyncError(errorMessage);
      toast({
        title: "Sync Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-background overflow-hidden font-sans">
      {/* 2. Center Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-background relative">
        {/* Global Header with Divider */}
        {(headerTitle || activeView === "DASHBOARD") && (
          <>
            {/* ── Mobile pill-bar navbar (md:hidden) ── */}
            <div className="md:hidden px-3 pt-2.5 pb-2">
              <div className="flex items-center gap-2.5 h-11 px-3 rounded-2xl bg-muted/40 border border-border/50 shadow-sm">
                {/* Left icon */}
                {headerAction ? (
                  <div className="shrink-0 text-muted-foreground">
                    {headerAction}
                  </div>
                ) : (
                  <Icons.Home
                    size={18}
                    className="shrink-0 text-muted-foreground/70"
                  />
                )}

                {/* Center title */}
                <span className="flex-1 text-sm font-medium text-foreground/80 truncate">
                  {headerTitle || "Dashboard"}
                </span>

                {/* Right icons */}
                {activeView === "DASHBOARD" && (
                  <button
                    onClick={onCreateNew}
                    className="shrink-0 p-1 text-muted-foreground/70 hover:text-foreground transition-colors"
                  >
                    <Icons.Plus size={18} />
                  </button>
                )}
                <MobileStockSearch
                  stocks={stocks}
                  activeView={activeView}
                  selectedStockId={selectedStockId}
                  onSelectStock={onSelectStock}
                  onCreateNew={onCreateNew}
                />
              </div>
            </div>

            {/* ── Desktop header (hidden on mobile) ── */}
            <div className="hidden md:flex px-6 py-2 items-center justify-between bg-background">
              <div className="flex items-center gap-3 min-w-0">
                {headerAction}
                <div className="min-w-0">
                  <h1 className="text-xl font-bold tracking-tight text-foreground truncate">
                    {headerTitle || "Dashboard"}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-4">
                {activeView === "DASHBOARD" && (
                  <Button
                    onClick={onCreateNew}
                    className="shadow-lg h-9 px-3 rounded-md text-sm"
                  >
                    <Icons.Plus className="h-4 w-4" />
                    <span className="ml-2">Add Stock Engine</span>
                  </Button>
                )}

                {/* User Profile Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="hidden xl:flex items-center gap-2 px-2.5 py-1.5 h-auto rounded-lg border bg-muted/30 backdrop-blur-sm hover:bg-muted/50"
                    >
                      {user?.profilePicture ? (
                        <img
                          src={user.profilePicture}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 rounded-full border border-border"
                        />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold border border-border">
                          {user?.name?.charAt(0) || "?"}
                        </div>
                      )}
                      <div className="flex flex-col items-start text-left min-w-0 max-w-[140px]">
                        <span className="text-xs font-medium truncate w-full">
                          {user?.name || "User"}
                        </span>
                        <span className="text-[9px] text-muted-foreground truncate w-full leading-tight">
                          {user?.email || ""}
                        </span>
                      </div>
                      <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-52 p-1.5 text-sm"
                  >
                    <DropdownMenuLabel className="font-normal px-2 py-1.5">
                      <div className="flex flex-col gap-0.5">
                        <p className="text-sm font-medium truncate">
                          {user?.name || "User"}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {user?.email || ""}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="my-1" />
                    <DropdownMenuItem
                      className="py-2 px-2 text-sm"
                      onClick={() =>
                        setTheme(theme === "dark" ? "light" : "dark")
                      }
                    >
                      {theme === "dark" ? (
                        <>
                          <Sun className="mr-2 h-4 w-4" />
                          Light mode
                        </>
                      ) : (
                        <>
                          <Moon className="mr-2 h-4 w-4" />
                          Dark mode
                        </>
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-1" />
                    <DropdownMenuItem
                      className="py-2 px-2 text-sm"
                      onClick={handleLogout}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
            <Separator />
          </>
        )}

        <div className="flex flex-1 min-h-0">{children}</div>
      </main>

      {/* 3. Right Sidebar - Sync popup only (RightSideBar content is in App children) */}
      {activeView === "STOCK_DETAILS" && (
        <aside className="hidden xl:block w-0 overflow-visible">
          {/* Sync Popup - Manual Calibration */}
          <Dialog open={showSyncPopup} onOpenChange={setShowSyncPopup}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Icons.Refresh className="w-5 h-5 text-primary" />
                  Sync Portfolio
                </DialogTitle>
                <DialogDescription>
                  Manually update your total holdings to match your broker.
                  We'll adjust the base records while keeping your current cycle
                  intact.
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-muted-foreground">
                    Total Invested Amount ($)
                  </Label>
                  <Input
                    type="number"
                    placeholder="e.g. 150000"
                    value={syncForm.totalInvested}
                    onChange={(e) =>
                      setSyncForm({
                        ...syncForm,
                        totalInvested: e.target.value,
                      })
                    }
                    className="h-11 font-mono text-lg"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-muted-foreground">
                    Total Shares Quantity
                  </Label>
                  <Input
                    type="number"
                    placeholder="e.g. 50.5"
                    value={syncForm.totalShares}
                    onChange={(e) =>
                      setSyncForm({ ...syncForm, totalShares: e.target.value })
                    }
                    className="h-11 font-mono text-lg"
                  />
                </div>

                {/* Preview Diff Calculation */}
                {syncForm.totalInvested && syncForm.totalShares && (
                  <div className="rounded-md bg-muted/50 p-3 text-xs space-y-1 border border-dashed">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Calculated Avg Price:
                      </span>
                      <span className="font-mono font-bold">
                        $
                        {(
                          Number(syncForm.totalInvested) /
                          Number(syncForm.totalShares)
                        ).toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Error Message */}
                {syncError && (
                  <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive">
                    <div className="flex items-start gap-2">
                      <Icons.AlertCircle
                        size={16}
                        className="mt-0.5 shrink-0"
                      />
                      <div className="flex-1 space-y-1">
                        <p className="font-semibold">Sync Error</p>
                        <p className="text-xs leading-relaxed whitespace-pre-wrap break-words">
                          {syncError}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setShowSyncPopup(false);
                    setSyncError(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSync}
                  disabled={
                    !syncForm.totalInvested ||
                    !syncForm.totalShares ||
                    isSyncing
                  }
                >
                  {isSyncing ? (
                    <>
                      <Icons.Refresh className="mr-2 h-4 w-4 animate-spin" />
                      Syncing...
                    </>
                  ) : (
                    "Update Portfolio"
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </aside>
      )}
    </div>
  );
};

export default MainLayout;
