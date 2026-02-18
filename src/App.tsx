import React, { useEffect, useMemo } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
  useParams,
  Navigate,
  Outlet,
} from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { checkAuth, clearAuth } from "./store/slices/authSlice";
import {
  updateStock,
  setSelectedStock,
  setTempStrategyConfig,
  setShowDsipOnly,
  setStocks,
} from "./store/slices/stocksSlice";
import {
  showCelebrationModal,
  hideCelebrationModal,
} from "./store/slices/uiSlice";
import {
  fetchTrackerDetails,
  fetchAllTrackers,
} from "./store/slices/trackersSlice";
import { setOnUnauthorized } from "./lib/api";
import { createTracker } from "./lib/api.fetcher";
import { Stock, LoadFactor } from "./types";
import type { AppView } from "./types";

import { Icons } from "./constants";

import LandingPage from "./components/LandingPage";
import AuthCallback from "./components/AuthCallback";
import UnauthorizedAccess from "./components/UnauthorizedAccess";
import Dashboard from "./components/Dashboard";
import AddStock from "./components/AddStock";
import StockDetails from "./components/StockDetails";
import MainLayout from "./components/MainLayout";
import { ThemeProvider } from "./components/theme-provider";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "./components/NotFound";
import LeftSidebar from "./components/LeftSidebar";
import { RightSideBar } from "./components/RightSideBar";

function deriveActiveView(pathname: string): AppView {
  if (pathname === "/" || pathname === "") return "DASHBOARD";
  if (pathname.startsWith("/add")) return "ADD_STOCK";
  if (pathname.startsWith("/stock/")) return "STOCK_DETAILS";
  return "DASHBOARD";
}

// Auth guard: when not authenticated, only "/" shows landing; else redirect to "/"
function AuthGuard() {
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    if (location.pathname === "/" || location.pathname === "") {
      return <LandingPage />;
    }
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

// Authenticated app: layout + routes for dashboard, add stock, stock details
const AuthenticatedApp: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { id: stockIdParam } = useParams<{ id: string }>();

  const { stocks, tempStrategyConfig, showDsipOnly } = useAppSelector(
    (state) => state.stocks,
  );
  const { showCelebration } = useAppSelector((state) => state.ui);
  const { trackers, selectedTracker } = useAppSelector(
    (state) => state.trackers,
  );
  const [showSyncPopup, setShowSyncPopup] = React.useState(false);

  const pathname = location.pathname;
  const activeView = deriveActiveView(pathname);
  const selectedStockId =
    activeView === "STOCK_DETAILS" ? (stockIdParam ?? null) : null;

  // Fetch trackers when authenticated (parent already ensured auth)
  useEffect(() => {
    dispatch(fetchAllTrackers());
  }, [dispatch]);

  // When on stock details route, set selected stock and fetch tracker details
  useEffect(() => {
    if (stockIdParam) {
      dispatch(setSelectedStock(stockIdParam));
      const trackerId = parseInt(stockIdParam);
      if (!isNaN(trackerId)) {
        dispatch(fetchTrackerDetails(trackerId));
      }
    }
  }, [stockIdParam, dispatch]);

  // Map trackers from API to Stock format for UI components
  useMemo(() => {
    const mappedStocks: Stock[] = trackers.map((tracker) => ({
      id: tracker.trackerId.toString(),
      symbol: tracker.stockSymbol,
      name: tracker.stockName,
      convictionYears: 5,
      // TODO: Check if this is the default
      partitionDays: 1,
      partitionMonths: 1,
      loadFactor: "Aggressive" as any,
      totalBudget: tracker.totalCapitalPlanned,
      deployedAmount: tracker.totalCapitalInvestedSoFar,
      currentAverage:
        tracker.sharesHeldSoFar > 0
          ? tracker.totalCapitalInvestedSoFar / tracker.sharesHeldSoFar
          : 0,
      currentPrice: tracker.currentPrice,
      isPaused: tracker.status === 3,
      history: [],
      quantityOwned: tracker.sharesHeldSoFar,
      averagePriceOwned:
        tracker.sharesHeldSoFar > 0
          ? tracker.totalCapitalInvestedSoFar / tracker.sharesHeldSoFar
          : 0,
      convictionLevel: 75,
      priceMovementPct: 0,
      netProfitPercentage: tracker.netProfitPercentage,
    }));
    dispatch(setStocks(mappedStocks));
  }, [trackers, dispatch]);

  const handleAddStock = async (newStock: Stock) => {
    const deploymentStyleMap: Record<LoadFactor, string> = {
      [LoadFactor.GRADUAL]: "GRADUAL",
      [LoadFactor.MODERATE]: "MODERATE",
      [LoadFactor.AGGRESSIVE]: "AGGRESSIVE",
    };

    try {
      await createTracker({
        stock_symbol: newStock.symbol,
        conviction_period_years: newStock.convictionYears,
        total_capital_planned: newStock.totalBudget,
        partition_months: newStock.partitionMonths,
        deployment_style: deploymentStyleMap[newStock.loadFactor],
        base_conviction_score: newStock.convictionLevel,
        initial_invested_amount: newStock.averagePriceOwned || undefined,
        initial_shares_held: newStock.quantityOwned || undefined,
        is_fractional_shares_allowed: true,
      });

      if (stocks.length === 0) {
        dispatch(showCelebrationModal());
      }

      dispatch(fetchAllTrackers());
      navigate("/");
    } catch (error: any) {
      console.error("[App] Failed to create tracker:", error);
      alert(`Failed to create tracker: ${error.message || "Unknown error"}`);
    }
  };

  const handleUpdateStock = (updatedStock: Stock) => {
    dispatch(updateStock(updatedStock));
  };

  const handleSelectStock = (id: string) => {
    const trackerId = parseInt(id);
    if (!isNaN(trackerId)) {
      dispatch(fetchTrackerDetails(trackerId));
    }
    navigate(`/stock/${id}`);
  };

  const handleCreateNew = () => {
    dispatch(setSelectedStock(null));
    dispatch(setTempStrategyConfig(undefined));
    navigate("/add");
  };

  const handleCopyStrategy = (config: Partial<Stock>) => {
    dispatch(setTempStrategyConfig(config));
    navigate("/add");
  };

  const selectedStock = stocks.find((s) => s.id === selectedStockId);
  const stockToUse =
    selectedStock ||
    (selectedStockId
      ? {
          id: selectedStockId,
          symbol: "Loading...",
          name: "Loading...",
          convictionYears: 5,
          partitionMonths: 0,
          partitionDays: 30,
          loadFactor: "Aggressive" as any,
          totalBudget: 0,
          deployedAmount: 0,
          currentAverage: 0,
          currentPrice: 0,
          isPaused: false,
          history: [],
          quantityOwned: 0,
          averagePriceOwned: 0,
          convictionLevel: 75,
          priceMovementPct: 0,
        }
      : null);

  return (
    <>
      <MainLayout
        stocks={stocks}
        activeView={activeView}
        selectedStockId={selectedStockId}
        onSelectStock={handleSelectStock}
        onCreateNew={handleCreateNew}
        onUpdateStock={handleUpdateStock}
        headerTitle={
          activeView === "STOCK_DETAILS"
            ? `${stocks.find((s) => s.id === selectedStockId)?.symbol ?? ""} Tracker`
            : undefined
        }
        headerSubtitle={
          activeView === "STOCK_DETAILS"
            ? "Daily Smart Investment Execution"
            : undefined
        }
        headerAction={
          activeView === "STOCK_DETAILS" ? (
            <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
              <Icons.ArrowLeft size={18} />
            </Button>
          ) : undefined
        }
        showDsipOnly={showDsipOnly}
        setShowDsipOnly={(show: boolean) => dispatch(setShowDsipOnly(show))}
        showSyncPopup={showSyncPopup}
        setShowSyncPopup={setShowSyncPopup}
      >
        <div className="hidden md:flex h-full w-[300px] shrink-0">
          <LeftSidebar
            stocks={stocks}
            activeView={activeView}
            selectedStockId={selectedStockId}
            onSelectStock={handleSelectStock}
            onCreateNew={handleCreateNew}
          />
        </div>
        {activeView === "DASHBOARD" && (
          <Dashboard
            stocks={stocks}
            onAddStock={() => {
              dispatch(setTempStrategyConfig(undefined));
              navigate("/add");
            }}
            onSelectStock={handleSelectStock}
          />
        )}
        {activeView === "ADD_STOCK" && (
          <AddStock
            onBack={() => navigate("/")}
            onAdd={handleAddStock}
            initialValues={tempStrategyConfig}
          />
        )}
        {activeView === "STOCK_DETAILS" &&
          (stockToUse ? (
            <StockDetails
              stock={stockToUse}
              onBack={() => navigate("/")}
              onUpdate={handleUpdateStock}
              onCopyStrategy={handleCopyStrategy}
              showDsipOnly={showDsipOnly}
              setShowDsipOnly={(show: boolean) =>
                dispatch(setShowDsipOnly(show))
              }
            />
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400">
              Select a strategy to view details
            </div>
          ))}
        {activeView === "STOCK_DETAILS" && (
          <div className="hidden xl:flex h-full min-h-0 w-[330px] shrink-0 flex-col border-l bg-background overflow-hidden">
            <RightSideBar
              setShowSyncPopup={setShowSyncPopup}
              setShowDsipOnly={(show: boolean) =>
                dispatch(setShowDsipOnly(show))
              }
              showDsipOnly={showDsipOnly}
              selectedStockId={selectedStockId}
              selectedTracker={selectedTracker}
              stocks={stocks}
            />
          </div>
        )}
      </MainLayout>

      <Dialog
        open={showCelebration}
        onOpenChange={(open) => !open && dispatch(hideCelebrationModal())}
      >
        <DialogContent className="sm:max-w-md text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center animate-bounce">
              <span className="text-3xl">🎉</span>
            </div>
          </div>
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">
              Congratulations!
            </DialogTitle>
            <DialogDescription className="text-center pt-2 text-lg">
              You've successfully created your first{" "}
              <span className="font-bold text-primary">DSIP Stock Engine</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 text-muted-foreground text-sm">
            Your journey to disciplined, emotion-free investing starts now.
          </div>
          <DialogFooter className="sm:justify-center">
            <Button
              size="lg"
              onClick={() => dispatch(hideCelebrationModal())}
              className="w-full sm:w-auto min-w-[150px]"
            >
              Let's Go!
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

// Runs auth check and message listener on app load (must be inside Provider + Router)
function AuthInit() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  useEffect(() => {
    setOnUnauthorized(() => {
      dispatch(clearAuth());
    });
  }, [dispatch]);

  return null;
}

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
          <AuthInit />
          <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 font-sans">
            <Routes>
              <Route path="/auth/callback" element={<AuthCallback />} />
              <Route
                path="/auth/unauthorized"
                element={<UnauthorizedAccess />}
              />
              <Route path="/" element={<AuthGuard />}>
                <Route index element={<AuthenticatedApp />} />
                <Route path="add" element={<AuthenticatedApp />} />
                <Route path="stock/:id" element={<AuthenticatedApp />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
            <Toaster />
          </div>
        </ThemeProvider>
      </BrowserRouter>
    </Provider>
  );
};

export default App;
