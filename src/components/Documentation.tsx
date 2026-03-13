import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sun, Moon } from "lucide-react";

const sections = [
  { id: "whatIsDsip", title: "What is DSIP" },
  { id: "howDsipWorks", title: "How DSIP Engine Works" },
  { id: "stockAnalysis", title: "DSIP Help for Stock Analysis" },
  { id: "activateEngine", title: "Activate Stock Engine" },
  { id: "purpose", title: "Purpose of DSIP Engine" },
  { id: "simulation", title: "Simulation" },
  { id: "simulationWorking", title: "Simulation Working" },
];

const Documentation = () => {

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
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">DSIP — Daily SIP Investment Engine</h2>

            <p className="text-muted-foreground">
              DSIP is a smart platform that enables investors to automate and manage daily SIP (Systematic Investment Plan) strategies. It allows you to configure stock engines, monitor portfolio performance, and execute intelligent daily orders based on real-time market conditions.
            </p>

            <p className="text-muted-foreground">
              Each stock engine represents a tailored investment strategy, allocating capital according to conviction levels over a defined budget and time horizon.
            </p>

            <h4 className="font-semibold">Key Screens</h4>

            <ul className="list-disc ml-5 text-muted-foreground">
              <li>
                <strong>Home:</strong> Portfolio overview showing Total Market Value, Invested Capital, Active Engines, Net Yield, and per-engine performance cards with deployment progress.
              </li>
              <li>
                <strong>Tracker:</strong> Per-stock execution interface with daily Market Context input (price change %, conviction slider), Engine Configuration details, Live Investment Cycle progress, and an Investment Performance panel.
              </li>
            </ul>

            <h4 className="font-semibold">Highlights</h4>

            <ul className="list-disc ml-5 text-muted-foreground">
              <li>Conviction-based allocation across stocks</li>
              <li>AI-assisted decision support for daily SIP execution</li>
              <li>Visual tracking of investment cycles and portfolio growth</li>
              <li>Strategy simulation and risk assessment</li>
            </ul>
          </div>
        );

      case "howDsipWorks":
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">How DSIP Engine Works</h2>

            <p className="text-muted-foreground">
              The DSIP Engine works by processing historical stock market data
              and applying investment strategies to simulate possible outcomes.
            </p>

            <h4 className="font-semibold">Working Process</h4>

            <ul className="list-disc ml-5 text-muted-foreground">
              <li>Select a stock symbol or company ticker</li>
              <li>Choose the simulation date range</li>
              <li>Define investment strategy parameters</li>
              <li>Run the DSIP simulation engine</li>
              <li>Analyze profit, loss, and trading patterns</li>
            </ul>

            <p className="text-muted-foreground">
              The engine evaluates stock movements during the selected time
              period and calculates results based on the configured strategy.
            </p>
          </div>
        );

      case "stockAnalysis":
        return (
          <div className="space-y-4">

            <h2 className="text-xl font-semibold">
              DSIP Help for Stock Analysis
            </h2>

            <p className="text-muted-foreground">
              DSIP provides advanced tools for analyzing stock market
              performance. Investors can explore price movements, identify
              profitable stocks, and understand market trends.
            </p>

            <h4 className="font-semibold">Analysis Capabilities</h4>

            <ul className="list-disc ml-5 text-muted-foreground">
              <li>Historical price trend analysis</li>
              <li>Stock volatility analysis</li>
              <li>Market performance insights</li>
              <li>Profitability prediction</li>
              <li>Strategy performance evaluation</li>
            </ul>

            <p className="text-muted-foreground">
              These insights help investors make informed decisions rather
              than relying on speculation.
            </p>

          </div>
        );

      case "activateEngine":
        return (
          <div className="space-y-4">

            <h2 className="text-xl font-semibold">
              Activate Stock Engine
            </h2>

            <p className="text-muted-foreground">
              Before running simulations or analysis, the DSIP engine must be
              activated. Activation ensures that the system loads stock data
              and prepares the simulation environment.
            </p>

            <h4 className="font-semibold">Activation Steps</h4>

            <ul className="list-disc ml-5 text-muted-foreground">
              <li>Login to the DSIP dashboard</li>
              <li>Select the desired stock symbol</li>
              <li>Configure simulation parameters</li>
              <li>Activate the engine</li>
              <li>Run stock analysis or simulation</li>
            </ul>

          </div>
        );

      case "purpose":
        return (
          <div className="space-y-4">

            <h2 className="text-xl font-semibold">
              Purpose of DSIP Engine
            </h2>

            <p className="text-muted-foreground">
              The primary purpose of the DSIP Engine is to help investors make
              better investment decisions using data-driven analysis.
            </p>

            <h4 className="font-semibold">Main Objectives</h4>

            <ul className="list-disc ml-5 text-muted-foreground">
              <li>Reduce investment risk</li>
              <li>Provide simulation-based insights</li>
              <li>Improve stock selection strategies</li>
              <li>Support long-term investment planning</li>
              <li>Enable safe strategy testing</li>
            </ul>

          </div>
        );

      case "simulation":
        return (
          <div className="space-y-4">

            <h2 className="text-xl font-semibold">
              Simulation
            </h2>

            <p className="text-muted-foreground">
              The simulation feature allows users to test stock investment
              strategies using historical market data. This enables investors
              to evaluate strategies without risking real money.
            </p>

            <h4 className="font-semibold">Simulation Features</h4>

            <ul className="list-disc ml-5 text-muted-foreground">
              <li>Select stock symbol</li>
              <li>Choose simulation start and end dates</li>
              <li>Apply trading strategy</li>
              <li>Analyze performance results</li>
            </ul>

          </div>
        );

      case "simulationWorking":
        return (
          <div className="space-y-4">

            <h2 className="text-xl font-semibold">
              Simulation Working
            </h2>

            <p className="text-muted-foreground">
              The simulation engine processes stock data within the selected
              period and calculates investment outcomes based on defined
              trading rules.
            </p>

            <h4 className="font-semibold">Simulation Process</h4>

            <ul className="list-disc ml-5 text-muted-foreground">
              <li>Fetch historical stock market data</li>
              <li>Apply trading algorithm</li>
              <li>Calculate buy and sell points</li>
              <li>Measure profit and loss</li>
              <li>Generate analysis report</li>
            </ul>

          </div>
        );

    
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* Header */}
      <div className="flex justify-between items-center p-4 border-b">

        <h1 className="text-xl font-bold">
          DSIP Documentation
        </h1>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => navigate("/home")}
          >
            Back to Dashboard
          </Button>

          <Button
            variant="outline"
            size="icon"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <Moon size={18}/> : <Sun size={18}/> }
          </Button>

        </div>

      </div>

      {/* Layout */}
      <div className="grid grid-cols-12 gap-6 p-6">

        {/* Sidebar */}
        <div className="col-span-3 space-y-3">

          {sections.map((section) => (
            <div
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`p-3 border rounded-lg cursor-pointer transition
              ${activeSection === section.id
                ? "bg-indigo-600 text-white"
                : "hover:bg-muted"}`}
            >
              {section.title}
            </div>
          ))}

        </div>

        {/* Content */}
        <div className="col-span-9 border rounded-lg p-6 bg-card">
          {renderContent()}
        </div>

      </div>

    </div>
  );
};

export default Documentation;