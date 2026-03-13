import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ModeToggle } from "@/components/mode-toggle";
import StockSearch from "@/components/StockSearch";

const Simulation = () => {
  const navigate = useNavigate();

  const [symbol, setSymbol] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Receive selected stock from StockSearch
  const handleStockSelect = (selectedSymbol: string) => {
    setSymbol(selectedSymbol);
  };

  const runSimulation = () => {
    if (!symbol || !startDate || !endDate) {
      alert("Please fill all fields");
      return;
    }

    console.log({
      symbol,
      startDate,
      endDate,
    });

    navigate("/simulationresult", {
      state: {
        symbol,
        startDate,
        endDate,
      },
    });
  };

  return (
    <div className="min-h-screen bg-background">

      {/* Header */}
      <div className="flex justify-between items-center px-6 py-4 border-b">
        <h1 className="text-xl font-bold text-black dark:text-white">
          Simulation
        </h1>

        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => navigate("/home")}>
            Back to Dashboard
          </Button>

          <ModeToggle />
        </div>
      </div>

      {/* Simulation Form */}
      <div className="max-w-xl mx-auto mt-10 bg-card border rounded-lg p-6 shadow">

        <div className="space-y-4">

          {/* Stock Search */}
          <div>
            <label className="text-sm font-medium text-black dark:text-white">
              Stock
            </label>

            <StockSearch onSelect={handleStockSelect} />

            {symbol && (
              <p className="text-sm text-muted-foreground mt-1">
                Selected: {symbol}
              </p>
            )}
          </div>

          {/* Start Date */}
          <div>
            <label className="text-sm font-medium text-black dark:text-white">
              Start Date
            </label>

            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="text-black dark:text-white dark:[color-scheme:dark]"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="text-sm font-medium text-black dark:text-white">
              End Date
            </label>

            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="text-black dark:text-white dark:[color-scheme:dark]"
            />
          </div>

          {/* Run Simulation */}
          <Button
            className="w-full mt-4"
            onClick={runSimulation}
            disabled={!symbol || !startDate || !endDate}
          >
            Run Simulation
          </Button>

        </div>
      </div>
    </div>
  );
};

export default Simulation;