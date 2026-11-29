import {
  ArrowRight,
  BarChart3,
  Brain,
  Building2,
  Calendar,
  Layers,
  Sparkles,
  Upload,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import DatasetModal from "../components/DatasetModal";
import StatCard from "../components/StatCard";

// =========================================================
// QUICK ACTION CARD COMPONENT
// =========================================================

interface QuickCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
  cta: string;
  onClick: () => void;
  accent?: "blue" | "violet" | "indigo";
}

const QuickCard = ({
  icon: Icon,
  title,
  description,
  cta,
  onClick,
  accent = "blue",
}: QuickCardProps) => {
  const accentMap: Record<string, string> = {
    blue: "bg-[#EAF8F0] text-[#0e6e60] border border-[#D2EFE0] dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800/40",
    violet:
      "bg-[#EAF8F0] text-[#0e6e60] border border-[#D2EFE0] dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800/40",
    indigo:
      "bg-[#EAF8F0] text-[#0e6e60] border border-[#D2EFE0] dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800/40",
  };
  const btnMap: Record<string, string> = {
    blue: "bg-[#0e6e60] hover:bg-[#0a574c] text-white shadow-sm",
    violet: "bg-[#0e6e60] hover:bg-[#0a574c] text-white shadow-sm",
    indigo: "bg-[#0e6e60] hover:bg-[#0a574c] text-white shadow-sm",
  };

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-slate-300 dark:border-[#1e2942] dark:bg-[#101a33] dark:hover:border-[#233152]">
      <div
        className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${accentMap[accent]}`}
      >
        <Icon size={22} />
      </div>
      <h3 className="text-base font-bold text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        {description}
      </p>
      <button
        onClick={onClick}
        className={`mt-5 flex items-center gap-1.5 self-start rounded-lg px-4 py-2 text-sm font-semibold transition ${btnMap[accent]}`}
      >
        {cta}
        <ArrowRight size={15} />
      </button>
    </div>
  );
};

// =========================================================
// DASHBOARD OVERVIEW PAGE
// =========================================================

const Dashboard = () => {
  const [datasetOpen, setDatasetOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="space-y-8">
      {/* ───── HERO BANNER ───── */}

      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-[#1e2942] dark:bg-[#101a33]">

  <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">

    {/* Light Green Content Card */}
    <div >

      <h1 className="text-3xl font-bold leading-tight text-slate-900 dark:text-white md:text-4xl">
        StayWise
      </h1>

      <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[#0e6e60] dark:text-teal-400">
        Patient Stay Prediction & Hospital Analysis Platform
      </p>

      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        An intelligent platform that uses machine learning to predict
        expected patient length of stay, helping hospitals optimise bed
        allocation, improve discharge planning, and streamline operational
        workflows.
      </p>

    </div>

    {/* Right Side: Vertically Stacked Buttons */}
    <div className="flex w-full shrink-0 flex-col gap-3 lg:w-56">

      {/* Explore Dataset - Primary Green */}
      <button
        onClick={() => setDatasetOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0e6e60] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0a574c]"
      >
        <Sparkles size={16} />
        Explore Dataset
      </button>

      {/* Run a Prediction - White */}
      <button
        onClick={() => navigate("/prediction", { replace: true })}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-[#1e2942] dark:bg-[#18233c] dark:text-slate-200 dark:hover:bg-[#202d4d]"
      >
        <Sparkles size={16} />
        Run a Prediction
      </button>

    </div>

  </div>

</section>

      {/* ───── KPI STAT CARDS ───── */}

      <section>
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0e6e60] dark:text-teal-400">
            Platform Overview
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Key Dataset &amp; Model Metrics
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Patient Records"
            value="318,438"
            subtitle="Verified admission records"
            icon={Users}
          />
          <StatCard
            title="Hospital Facilities"
            value="32"
            subtitle="Distinct hospital codes"
            icon={Building2}
          />
          <StatCard
            title="Stay Categories"
            value="11"
            subtitle="0–10 to 100+ days range"
            icon={Calendar}
          />
          <StatCard
            title="Clinical Departments"
            value="5"
            subtitle="Specialised care units"
            icon={Layers}
          />
        </div>
      </section>

      {/* ───── QUICK ACTIONS (PRIMARY FEATURES) ───── */}

      <section>
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0e6e60] dark:text-teal-400">
            Workflows
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Quick Actions
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* 1. Predict Patient Stay */}
          <QuickCard
            icon={Sparkles}
            title="Predict Patient Stay"
            description="Predict expected length of stay for an individual patient based on admission attributes, illness severity, ward type, and bed grade."
            cta="Predict Stay"
            onClick={() => navigate("/prediction", { replace: true })}
            accent="blue"
          />

          {/* 2. Bulk Prediction */}
          <QuickCard
            icon={Upload}
            title="Bulk Prediction"
            description="Upload CSV batches of patient admission records to generate high-throughput automated length-of-stay predictions."
            cta="Upload CSV"
            onClick={() => navigate("/bulk-prediction", { replace: true })}
            accent="violet"
          />

          {/* 3. Stay Analytics */}
          <QuickCard
            icon={BarChart3}
            title="Stay Analytics"
            description="Explore historical stay distribution across 11 duration brackets, clinical departments, demographics, and admission paths."
            cta="View Analytics"
            onClick={() => navigate("/analytics", { replace: true })}
            accent="blue"
          />

          {/* 4. Model Evaluation */}
          <QuickCard
            icon={Brain}
            title="Model Evaluation"
            description="Inspect the XGBoost classifier's performance across 11 multi-class bins, confusion matrix, and baseline comparison."
            cta="View Evaluation"
            onClick={() => navigate("/model-evaluation", { replace: true })}
            accent="indigo"
          />
        </div>
      </section>

      {/* Dataset Details Modal */}
      <DatasetModal
        isOpen={datasetOpen}
        onClose={() => setDatasetOpen(false)}
        darkMode={document.documentElement.classList.contains("dark")}
      />
    </div>
  );
};

export default Dashboard;
