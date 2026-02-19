import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useNavigate, useParams } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { checkAuth, clearAuth } from './store/slices/authSlice';
import { updateStock, setSelectedStock, setTempStrategyConfig, setShowDsipOnly, setStocks } from './store/slices/stocksSlice';
import { showCelebrationModal, hideCelebrationModal } from './store/slices/uiSlice';
import { fetchTrackerDetails, createTracker, fetchAllTrackers } from './store/slices/trackersSlice';
import { setOnUnauthorized } from './lib/api';
import { Stock, LoadFactor } from './types';

import LandingPage from './components/LandingPage';
import AuthCallback from './components/AuthCallback';
import UnauthorizedAccess from './components/UnauthorizedAccess';
import Dashboard from './components/Dashboard';
import AddStock from './components/AddStock';
import StockDetails from './components/StockDetails';
import MainLayout from './components/MainLayout';
import { ThemeProvider } from './components/theme-provider';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Toaster } from "@/components/ui/toaster";
import NotFound from './components/NotFound';

const LoadingSpinner: React.FC = () => (
  <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-950 flex items-center justify-center">
    <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

// Shows landing page for unauthenticated users, redirects to /dashboard if authenticated
const LandingGuard: React.FC = () => {
  const { isAuthenticated } = useAppSelector(state => state.auth);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <LandingPage />;
};

// Protected app shell — auth guard, data loading, layout wrapper
const AppShell: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector(state => state.auth);
  const { trackers } = useAppSelector(state => state.trackers);
  const { showCelebration } = useAppSelector(state => state.ui);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchAllTrackers());
    }
  }, [isAuthenticated, dispatch]);

  // Map trackers from API to Stock format for UI components
  useEffect(() => {
    const mappedStocks: Stock[] = trackers.map(tracker => ({
      id: tracker.trackerId.toString(),
      symbol: tracker.stockSymbol,
      name: tracker.stockName,
      convictionYears: 5,
      partitionMonths: 1,
      loadFactor: 'Aggressive' as any,
      totalBudget: tracker.totalCapitalPlanned,
      deployedAmount: tracker.totalCapitalInvestedSoFar,
      currentAverage: tracker.sharesHeldSoFar > 0 ? tracker.totalCapitalInvestedSoFar / tracker.sharesHeldSoFar : 0,
      currentPrice: tracker.currentPrice,
      isPaused: tracker.status === 3,
      history: [],
      quantityOwned: tracker.sharesHeldSoFar,
      averagePriceOwned: tracker.sharesHeldSoFar > 0 ? tracker.totalCapitalInvestedSoFar / tracker.sharesHeldSoFar : 0,
      convictionLevel: 75,
      priceMovementPct: 0,
      net_profit_percentage: tracker.net_profit_percentage,
      dsip_net_profit_percentage: tracker.dsip_net_profit_percentage,
    }));
    dispatch(setStocks(mappedStocks));
  }, [trackers, dispatch]);

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <MainLayout>
        <Outlet />
      </MainLayout>

      {/* First DSIP Celebration Modal */}
      <Dialog open={showCelebration} onOpenChange={(open) => !open && dispatch(hideCelebrationModal())}>
        <DialogContent className="sm:max-w-md text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center animate-bounce">
              <span className="text-3xl">🎉</span>
            </div>
          </div>
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">Congratulations!</DialogTitle>
            <DialogDescription className="text-center pt-2 text-lg">
              You've successfully created your first <span className="font-bold text-primary">DSIP Stock Engine</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 text-muted-foreground text-sm">
            Your journey to disciplined, emotion-free investing starts now.
          </div>
          <DialogFooter className="sm:justify-center">
            <Button size="lg" onClick={() => dispatch(hideCelebrationModal())} className="w-full sm:w-auto min-w-[150px]">
              Let's Go!
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

// Page wrapper: Dashboard
const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { stocks } = useAppSelector(state => state.stocks);

  return (
    <Dashboard
      stocks={stocks}
      onAddStock={() => {
        dispatch(setTempStrategyConfig(undefined));
        navigate('/add-stock');
      }}
      onSelectStock={(id) => {
        dispatch(setSelectedStock(id));
        const trackerId = parseInt(id);
        if (!isNaN(trackerId)) {
          dispatch(fetchTrackerDetails(trackerId));
        }
        navigate(`/tracker/${id}`);
      }}
    />
  );
};

// Page wrapper: Add Stock
const AddStockPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { stocks, tempStrategyConfig } = useAppSelector(state => state.stocks);

  const handleAddStock = async (newStock: Stock) => {
    const deploymentStyleMap: Record<LoadFactor, string> = {
      [LoadFactor.GRADUAL]: 'GRADUAL',
      [LoadFactor.MODERATE]: 'MODERATE',
      [LoadFactor.AGGRESSIVE]: 'AGGRESSIVE',
    };

    try {
      const requestPayload = {
        stock_symbol: newStock.symbol,
        conviction_period_years: newStock.convictionYears,
        total_capital_planned: newStock.totalBudget,
        partition_months: newStock.partitionMonths,
        deployment_style: deploymentStyleMap[newStock.loadFactor],
        base_conviction_score: newStock.convictionLevel,
        initial_invested_amount: newStock.averagePriceOwned,
        initial_shares_held: newStock.quantityOwned,
        is_fractional_shares_allowed: true,
      };

      await dispatch(createTracker(requestPayload)).unwrap();

      if (stocks.length === 0) {
        dispatch(showCelebrationModal());
      }

      dispatch(fetchAllTrackers());
      navigate('/dashboard');
    } catch (error: any) {
      console.error('[App] Failed to create tracker:', error);
      alert(`Failed to create tracker: ${error.message || 'Unknown error'}`);
    }
  };

  return (
    <AddStock
      onBack={() => navigate('/dashboard')}
      onAdd={handleAddStock}
      initialValues={tempStrategyConfig}
    />
  );
};

// Page wrapper: Stock/Tracker Details
const TrackerPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { stocks, showDsipOnly } = useAppSelector(state => state.stocks);

  useEffect(() => {
    if (id) {
      dispatch(setSelectedStock(id));
      const trackerId = parseInt(id);
      if (!isNaN(trackerId)) {
        dispatch(fetchTrackerDetails(trackerId));
      }
    }
  }, [id, dispatch]);

  const selectedStock = stocks.find(s => s.id === id);
  const stockToUse = selectedStock || {
    id: id || '',
    symbol: 'Loading...',
    name: 'Loading...',
    convictionYears: 5,
    partitionMonths: 1,
    loadFactor: 'Aggressive' as any,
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
  };

  return (
    <StockDetails
      stock={stockToUse}
      onBack={() => navigate('/dashboard')}
      onUpdate={(s) => dispatch(updateStock(s))}
      onCopyStrategy={(config) => {
        dispatch(setTempStrategyConfig(config));
        navigate('/add-stock');
      }}
      showDsipOnly={showDsipOnly}
      setShowDsipOnly={(show) => dispatch(setShowDsipOnly(show))}
    />
  );
};

// Top-level auth initializer — runs checkAuth once, shows spinner while loading
const AppRoutes: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector(state => state.auth);

  useEffect(() => {
    setOnUnauthorized(() => {
      dispatch(clearAuth());
    });
  }, [dispatch]);

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <Routes>
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/auth/unauthorized" element={<UnauthorizedAccess />} />
      <Route path="/" element={<LandingGuard />} />
      <Route element={<AppShell />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/add-stock" element={<AddStockPage />} />
        <Route path="/tracker/:id" element={<TrackerPage />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
          <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 font-sans">
            <AppRoutes />
            <Toaster />
          </div>
        </ThemeProvider>
      </BrowserRouter>
    </Provider>
  );
};

export default App;
