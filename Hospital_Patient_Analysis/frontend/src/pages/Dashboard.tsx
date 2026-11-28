import {
  ArrowRight,
  BarChart3,
  Brain,
  Building2,
  Calendar,
  Database,
  Layers,
  Sparkles,
  Upload,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import DatasetModal from "../components/DatasetModal";
import Footer from "../components/Footer";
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
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    violet:
      "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
    indigo:
      "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400",
  };
  const btnMap: Record<string, string> = {
    blue: "bg-blue-600 hover:bg-blue-700 shadow-blue-500/20",
    violet: "bg-violet-600 hover:bg-violet-700 shadow-violet-500/20",
    indigo: "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20",
  };

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-[#131920]">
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
        className={`mt-5 flex items-center gap-1.5 self-start rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-sm transition ${btnMap[accent]}`}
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

      <section className="relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/70 via-violet-50/40 to-white px-8 py-10 dark:border-blue-500/15 dark:from-[#0b1329] dark:via-[#0d1020] dark:to-[#090d12]">
        {/* Decorative blobs */}
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-violet-200/40 blur-3xl dark:bg-violet-500/5" />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Text block */}
          <div className="max-w-2xl">
            <h1 className="text-3xl font-bold leading-tight text-slate-900 dark:text-white md:text-4xl">
              StayWise
            </h1>
            <p className="mt-1 text-base font-semibold text-violet-600 dark:text-violet-400">
              Predict Better. Plan Smarter. Manage Patient Flow.
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              An intelligent platform that uses machine learning to predict
              expected patient length of stay, helping hospitals optimise bed
              allocation, improve discharge planning, and streamline operational
              workflows.
            </p>

            {/* CTA row */}
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => navigate("/prediction")}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-500/25 transition hover:from-blue-700 hover:to-violet-700"
              >
                <Sparkles size={16} />
                Run a Prediction
              </button>
              <button
                onClick={() => setDatasetOpen(true)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <Database size={16} />
                Explore Dataset
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ───── KPI STAT CARDS ───── */}

      <section>
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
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
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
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
            onClick={() => navigate("/prediction")}
            accent="blue"
          />

          {/* 2. Bulk Prediction */}
          <QuickCard
            icon={Upload}
            title="Bulk Prediction"
            description="Upload CSV batches of patient admission records to generate high-throughput automated length-of-stay predictions."
            cta="Upload CSV"
            onClick={() => navigate("/bulk-prediction")}
            accent="violet"
          />

          {/* 3. Stay Analytics */}
          <QuickCard
            icon={BarChart3}
            title="Stay Analytics"
            description="Explore historical stay distribution across 11 duration brackets, clinical departments, demographics, and admission paths."
            cta="View Analytics"
            onClick={() => navigate("/analytics")}
            accent="blue"
          />

          {/* 4. Model Evaluation */}
          <QuickCard
            icon={Brain}
            title="Model Evaluation"
            description="Inspect the XGBoost classifier's performance across 11 multi-class bins, confusion matrix, and baseline comparison."
            cta="View Evaluation"
            onClick={() => navigate("/model-evaluation")}
            accent="indigo"
          />
        </div>
      </section>

      <Footer />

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
