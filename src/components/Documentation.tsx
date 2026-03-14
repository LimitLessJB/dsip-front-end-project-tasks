import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  BookOpen, 
  Sun, 
  Moon, 
  ChevronRight, 
  Zap, 
  Activity, 
  ShieldCheck, 
  BarChart3, 
  LayoutDashboard,
  Info
} from "lucide-react";

// --- Types for TypeScript ---
interface ComponentProps {
  children: React.ReactNode;
  className?: string;
}

interface Section {
  id: string;
  title: string;
}

// --- Modular Card Components ---
const Card = ({ children }: { children: React.ReactNode }) => (
  <div className="border rounded-2xl bg-card shadow-sm overflow-hidden relative group transition-all duration-300 hover:shadow-md hover:border-indigo-500/30">
    {children}
  </div>
);

const CardHeader = ({ children, className = "" }: ComponentProps) => (
  <div className={`p-6 ${className}`}>{children}</div>
);

const CardTitle = ({ children, className = "" }: ComponentProps) => (
  <h3 className={`font-bold tracking-tight text-foreground ${className}`}>{children}</h3>
);

const CardContent = ({ children, className = "" }: ComponentProps) => (
  <div className={`p-6 pt-0 ${className}`}>{children}</div>
);

// --- Sections Configuration ---
const sections: Section[] = [
  { id: "whatIsDsip", title: "What is DSIP?" },
  { id: "howDsipWorks", title: "How DSIP Engine Works" },
  { id: "activateEngine", title: "Activate Stock Engine" },
  { id: "simulation", title: "Simulation" },
  { id: "simulationWorking", title: "Simulation Working" },
  { id: "stockAnalysis", title: "Stock Analysis Tools" },
  { id: "purpose", title: "System Purpose" },
];

const Documentation: React.FC = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("whatIsDsip");
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const renderContent = () => {
    switch (activeSection) {
      case "whatIsDsip":
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div>
              <h2 className="text-3xl font-black tracking-tighter text-indigo-500 uppercase italic">Daily SIP Engine</h2>
              <p className="mt-2 text-lg text-muted-foreground italic">
                "Turning market volatility into a strategic advantage through automated daily conviction."
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center gap-2 border-b bg-muted/20">
                  <Activity className="text-indigo-500" size={18} />
                  <CardTitle className="text-sm">Contextual Execution</CardTitle>
                </CardHeader>
                <CardContent className="mt-4 text-sm text-muted-foreground leading-relaxed">
                  DSIP moves beyond "blind" monthly buys. It analyzes daily price action to execute orders when conviction is highest.
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center gap-2 border-b bg-muted/20">
                  <ShieldCheck className="text-emerald-500" size={18} />
                  <CardTitle className="text-sm">Risk Engineering</CardTitle>
                </CardHeader>
                <CardContent className="mt-4 text-sm text-muted-foreground leading-relaxed">
                  Built-in budget guardrails ensure your capital is deployed systematically over your chosen time horizon.
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case "howDsipWorks":
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <h2 className="text-3xl font-black tracking-tighter text-indigo-500 uppercase italic">The Engine Core</h2>
            <div className="grid grid-cols-1 gap-4">
              {[
                { title: "Data Ingestion", desc: "The engine pulls real-time price action and volume data for active trackers." },
                { title: "Conviction Processing", desc: "It maps your 'Conviction Slider' against intraday volatility to calculate buy-ins." },
                { title: "Smart Routing", desc: "Orders are executed systematically to ensure optimal average pricing." }
              ].map((item, idx) => (
                <div key={idx} className="p-4 border rounded-xl bg-muted/20 border-muted-foreground/10 flex gap-4">
                  <div className="text-indigo-500 font-black text-xl italic opacity-50">{idx + 1}</div>
                  <div>
                    <h4 className="font-bold text-sm uppercase">{item.title}</h4>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case "simulationWorking":
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <h2 className="text-2xl font-black uppercase tracking-tighter">Simulation Pipeline</h2>
            <div className="relative border-l-2 border-emerald-500/30 ml-4 pl-8 space-y-6">
              {[
                { title: "Historical Fetch", desc: "The engine retrieves OHLC data for the selected date range." },
                { title: "Strategy Overlay", desc: "Your conviction parameters are applied to every candle in the sequence." },
                { title: "Result Aggregation", desc: "Final P&L and Net Yield are calculated to show strategy viability." }
              ].map((step, idx) => (
                <div key={idx} className="relative">
                  <div className="absolute -left-[41px] top-0 w-6 h-6 bg-emerald-500 rounded-full border-4 border-background" />
                  <h4 className="font-bold text-sm italic">{step.title}</h4>
                  <p className="text-xs text-muted-foreground">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case "stockAnalysis":
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <h2 className="text-2xl font-black uppercase tracking-tighter">Intelligence Suite</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <BarChart3 className="text-indigo-500 mb-2" size={24} />
                  <CardTitle className="text-sm">Volatility Mapping</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  Determine if a stock's intraday "swing" potential is suitable for a Daily SIP strategy.
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <Zap className="text-amber-500 mb-2" size={24} />
                  <CardTitle className="text-sm">Conviction Backtesting</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  Simulate how varying conviction levels impact your long-term average acquisition cost.
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case "purpose":
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="p-8 border-2 border-dashed border-indigo-500/20 rounded-[2.5rem] bg-indigo-500/5 text-center">
              <h2 className="text-2xl font-black uppercase tracking-widest text-indigo-500 mb-4">Core Mission</h2>
              <p className="text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed">
                DSIP bridges the gap between <strong>Passive Investing</strong> and <strong>Active Trading</strong>. 
                We automate daily decision-making to build high-conviction positions without emotional fatigue.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-4 text-center">
              {['Discipline', 'Efficiency', 'Automation'].map((text, i) => (
                <div key={i}>
                  <h5 className="font-black text-xl text-foreground italic">0{i+1}</h5>
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-tighter">{text}</p>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return <div className="text-muted-foreground">Select a section to learn more.</div>;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300 font-sans">
      
      {/* --- Header with Navbar Dashboard Button --- */}
      <header className="sticky top-0 z-50 flex justify-between items-center px-6 py-4 border-b bg-background/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-500/20">
            <BookOpen className="text-white" size={20} />
          </div>
          <h1 className="text-xl font-black tracking-tighter uppercase italic">
            DSIP <span className="text-indigo-500">Documentation</span>
          </h1>
        </div>

        <div className="flex items-center gap-4">
          {/* --- STYLIZED NAVBAR DASHBOARD BUTTON --- */}
          <Button 
            variant="outline" 
            onClick={() => navigate("/home")}
            className="group relative flex items-center gap-3 h-11 px-4 
                       bg-card transition-all duration-300 rounded-xl overflow-hidden
                       border border-muted-foreground/20 
                       hover:border-blue-500/80 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] 
                       active:scale-95"
          >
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

          <Button 
            variant="outline" 
            size="icon" 
            className="rounded-xl h-11 w-11 border-muted-foreground/20 hover:border-indigo-500/50 transition-all" 
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <Moon size={18} /> : <Sun size={18} />}
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-8 p-6 max-w-7xl mx-auto">
        {/* Sidebar Index */}
        <aside className="col-span-12 lg:col-span-3 space-y-2">
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] px-3 mb-4">Core Index</p>
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`w-full p-3.5 text-left text-sm rounded-xl transition-all duration-200 flex justify-between items-center group
              ${activeSection === section.id
                ? "bg-indigo-600 text-white shadow-xl shadow-indigo-500/30 translate-x-1 font-bold"
                : "text-muted-foreground hover:bg-muted border border-transparent hover:border-muted-foreground/10"}`}
            >
              {section.title}
              <ChevronRight size={14} className={activeSection === section.id ? "opacity-100" : "opacity-0 group-hover:opacity-100"} />
            </button>
          ))}
        </aside>

        {/* Content Viewer */}
        <main className="col-span-12 lg:col-span-9">
          <div className="border rounded-[2.5rem] p-8 md:p-12 bg-card shadow-2xl min-h-[600px] relative overflow-hidden border-muted-foreground/10">
            {/* Decorative Background Glows */}
            <div className="absolute -right-32 -top-32 w-96 h-96 bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none animate-pulse" />
            <div className="absolute -left-32 -bottom-32 w-96 h-96 bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
            
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Documentation;