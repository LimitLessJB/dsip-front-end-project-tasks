import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";

const SimulationResult = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col">

      {/* Header */}
      <div className="flex justify-between items-center px-6 py-4 border-b">
        <h1 className="text-xl font-bold">Simulation Result</h1>

        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => navigate("/home")}>
            Go Back Home
          </Button>
          <ModeToggle />
        </div>
      </div>

      {/* Coming Soon Animation */}
      <div className="flex flex-1 items-center justify-center">

        <div className="text-center space-y-6">

          {/* Animated Loader */}
          <div className="flex justify-center">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>

          <h2 className="text-3xl font-bold tracking-tight">
            Coming Soon 🚀
          </h2>

          <p className="text-muted-foreground max-w-sm">
            Simulation results and analytics will be available here soon.
          </p>

        </div>

      </div>
    </div>
  );
};

export default SimulationResult;
