import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ModeToggle } from "@/components/mode-toggle";
import StockSearch from "@/components/StockSearch";
import { 
  Play, 
  Calendar, 
  Search, 
  Activity, 
  LayoutDashboard, // Added back for Navbar
  Info
} from "lucide-react";

const Simulation: React.FC = () => {
  const navigate = useNavigate();

  // --- State Management ---
  const [symbol, setSymbol] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const handleStockSelect = (selectedSymbol: string) => {
    setSymbol(selectedSymbol);
  };

  const runSimulation = () => {
    if (!symbol || !startDate || !endDate) return;
    
    navigate("/simulationresult", {
      state: { symbol, startDate, endDate },
    });
  };

  const isFormValid = symbol && startDate && endDate;

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300 font-sans">
      
      {/* --- Header with Glass-morphism --- */}
     
      <header className="sticky top-0 z-50 flex justify-between items-center px-6 py-4 border-b bg-background/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-500/20">
            <Activity className="text-white" size={20} />
          </div>
          <h1 className="text-xl font-black tracking-tighter uppercase">
            Strategy <span className="text-indigo-500">Simulator</span>
          </h1>
        </div>

        <div className="flex items-center gap-4">
          {/* --- STYLIZED NAVBAR DASHBOARD BUTTON WITH BORDER GLOW --- */}
          <Button 
            variant="outline" 
            onClick={() => navigate("/home")}
            className="group relative flex items-center gap-3 h-11 px-4 
                       bg-card transition-all duration-300 rounded-xl overflow-hidden
                       border border-muted-foreground/20 
                       hover:border-blue-500/80 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] 
                       active:scale-95"
          >
            {/* The blue blur glow effect (Internal) */}
            <div className="absolute -right-2 -top-2 w-8 h-8 bg-blue-500/10 rounded-full blur-xl group-hover:bg-blue-500/30 transition-colors" />
            
            <div className="flex items-center gap-2 relative z-10">
              <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-all duration-300">
                <LayoutDashboard size={16} />
              </div>
              <div className="text-left">
                <span className="block font-bold text-[10px] tracking-tight uppercase leading-none">Dashboard</span>
                
              </div>
            </div>
          </Button>

          <ModeToggle />
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6 mt-8">
        
        {/* --- NAVIGATION CARDS REMOVED PER REQUEST --- */}

        {/* --- MAIN SIMULATOR INTERFACE --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Side: Simulation Input Form */}
          <div className="lg:col-span-7">
            <div className="bg-card border border-muted-foreground/10 rounded-[2.5rem] p-8 md:p-10 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-20 -mt-20 w-40 h-40 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none" />
              
              <div className="space-y-8 relative z-10">
                <div className="space-y-3">
                  <h2 className="text-2xl font-black tracking-tighter uppercase italic">Configure Engine</h2>
                  <p className="text-sm text-muted-foreground">Define your parameters to begin historical strategy reconstruction.</p>
                </div>

                <div className="space-y-6">
                  {/* Stock Selection */}
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                      <Search size={14} className="text-indigo-500" /> 01. Select Asset
                    </label>
                    <StockSearch onSelect={handleStockSelect} />
                    {symbol && (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 rounded-xl text-xs font-bold animate-in fade-in slide-in-from-left-4 duration-500">
                        <Activity size={12} /> Target Locked: {symbol}
                      </div>
                    )}
                  </div>

                  {/* Date Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                        <Calendar size={14} className="text-indigo-500" /> 02. Start Date
                      </label>
                      <Input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="bg-muted/30 border-muted-foreground/10 focus:ring-2 focus:ring-indigo-500 transition-all rounded-xl h-12"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                        <Calendar size={14} className="text-indigo-500" /> 03. End Date
                      </label>
                      <Input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="bg-muted/30 border-muted-foreground/10 focus:ring-2 focus:ring-indigo-500 transition-all rounded-xl h-12"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button
                    onClick={runSimulation}
                    disabled={!isFormValid}
                    className={`w-full h-16 mt-4 font-black uppercase tracking-[0.15em] shadow-2xl transition-all duration-500 gap-3 rounded-2xl
                      ${!isFormValid 
                        ? "bg-muted text-muted-foreground opacity-50 cursor-not-allowed" 
                        : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/40 hover:scale-[1.02] active:scale-[0.98]"
                      }`}
                  >
                    Launch Simulation Engine <Play size={20} fill="currentColor" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Visual Context & Guide */}
          <div className="lg:col-span-5 space-y-8 py-4">
            <div className="space-y-3">
              <h3 className="font-black text-2xl tracking-tighter uppercase italic">
                System <span className="text-indigo-500">Logic</span>
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                The DSIP Simulator uses a high-frequency playback algorithm to determine how your daily conviction strategy would have performed during the selected timeline.
              </p>
            </div>

            {/* Workflow Steps */}
            <div className="space-y-4">
              {[
                { title: "Asset Ingestion", desc: "Granular historical data packets are fetched for the selected ticker." },
                { title: "Temporal Mapping", desc: "The engine creates a daily timeline based on your start and end points." },
                { title: "Strategy Application", desc: "Your custom conviction logic is applied to every trading day." }
              ].map((step, idx) => (
                <div key={idx} className="flex items-start gap-4 p-5 rounded-3xl border border-muted-foreground/10 bg-muted/20 hover:bg-muted/40 transition-all group">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-sm font-black shrink-0 shadow-lg shadow-indigo-500/30 group-hover:scale-110 transition-transform">
                    {idx + 1}
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest mb-1">{step.title}</h4>
                    <p className="text-[11px] leading-relaxed text-muted-foreground">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Educational Tooltip */}
            <div className="p-5 bg-indigo-500/5 border border-indigo-500/20 rounded-[2rem] relative overflow-hidden">
               <div className="flex gap-4 items-center">
                  <div className="bg-indigo-500/20 p-2 rounded-lg">
                    <Info className="text-indigo-500" size={20} />
                  </div>
                  <p className="text-[11px] text-indigo-500 font-bold leading-normal">
                    PRO TIP: By running simulations over "Bear Markets," you can identify the exact conviction settings needed to lower your average cost during downturns.
                  </p>
               </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Simulation;