import { useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import MainLayout from "./components/MainLayout";
import PredictionModal from "./components/PredictionModal";

import Dashboard from "./pages/Dashboard";
import Prediction from "./pages/Prediction";
import Analytics from "./pages/Analytics";
import ModelEvaluation from "./pages/ModelEvaluation";
import BulkPrediction from "./pages/BulkPrediction";
import PredictionHistory from "./pages/PredictionHistory";

function App() {
  const [predictionOpen, setPredictionOpen] = useState(false);

  return (
    <BrowserRouter>
      <MainLayout
        onPredictionClick={() =>
          setPredictionOpen(true)
        }
      >
        <Routes>
          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />

          {/* Overview */}
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          {/* Patient Stay Intelligence */}
          <Route
            path="/prediction"
            element={<Prediction />}
          />
          <Route
            path="/bulk-prediction"
            element={<BulkPrediction />}
          />

          {/* Stay Analytics */}
          <Route
            path="/analytics"
            element={<Analytics />}
          />

          {/* Model Evaluation */}
          <Route
            path="/model-evaluation"
            element={<ModelEvaluation />}
          />

          {/* Prediction History */}
          <Route
            path="/prediction-history"
            element={<PredictionHistory />}
          />
          <Route
            path="/flow-intelligence"
            element={<Navigate to="/dashboard" replace />}
          />
          <Route
            path="/about"
            element={<Navigate to="/dashboard" replace />}
          />

          {/* Catch-all redirect */}
          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />
        </Routes>
      </MainLayout>

      {predictionOpen && (
        <PredictionModal
          onClose={() =>
            setPredictionOpen(false)
          }
        />
      )}
    </BrowserRouter>
  );
}

export default App;
