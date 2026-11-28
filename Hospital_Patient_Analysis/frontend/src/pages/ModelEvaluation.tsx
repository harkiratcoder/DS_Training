import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart2,
  CheckCircle2,
  Cpu,
  Database,
  Grid,
  Info,
  Percent,
  Sliders,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";

// Load verified evaluation data generated from the held-out test set
import evaluationData from "../data/evaluation_results.json";

// =========================================================
// TYPES
// =========================================================

interface PerClassRow {
  classIndex: number;
  label: string;
  precision: number;
  recall: number;
  f1Score: number;
  support: number;
  percentageOfTestSet: number;
}

// =========================================================
// HELPER FOR HEATMAP COLOR INTENSITY
// =========================================================

function getCellColor(value: number, isDiagonal: boolean, maxVal: number = 100): string {
  if (value === 0) {
    return "bg-slate-50 text-slate-400 dark:bg-slate-900/40 dark:text-slate-600";
  }
  const intensity = Math.min(Math.round((value / maxVal) * 100), 100);

  if (isDiagonal) {
    if (intensity > 50) return "bg-blue-600 text-white font-bold";
    if (intensity > 25) return "bg-blue-500/80 text-white font-semibold";
    if (intensity > 10) return "bg-blue-500/40 text-blue-900 dark:text-blue-100 font-medium";
    return "bg-blue-500/20 text-blue-800 dark:text-blue-200";
  } else {
    if (intensity > 25) return "bg-violet-500/40 text-violet-900 dark:text-violet-100 font-medium";
    if (intensity > 10) return "bg-violet-500/20 text-violet-800 dark:text-violet-200";
    if (intensity > 3) return "bg-violet-500/10 text-slate-700 dark:text-slate-300";
    return "bg-slate-50 text-slate-600 dark:bg-slate-800/40 dark:text-slate-400";
  }
}

// =========================================================
// COMPONENT
// =========================================================

const ModelEvaluation = () => {
  const [matrixView, setMatrixView] = useState<"percentages" | "counts">("percentages");
  const [selectedCell, setSelectedCell] = useState<{
    actual: string;
    predicted: string;
    value: number | string;
    percentage: number;
  } | null>(null);

  const {
    metadata,
    overallMetrics,
    baselineComparison,
    classLabels,
    perClassPerformance,
    confusionMatrix,
    limitations,
  } = evaluationData;

  const maxRawCount = Math.max(...confusionMatrix.rawCounts.flat());

  return (
    <div className="space-y-8">
      {/* ───── PAGE HEADER ───── */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300">
              <Cpu size={13} />
              Evaluation Benchmark
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
              Test Set: {metadata.testSetSize.toLocaleString()} records
            </span>
          </div>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            Model Evaluation &amp; Diagnostics
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Rigorous evaluation of the trained XGBoost classifier on 20% unseen test data (63,688 episodes).
          </p>
        </div>

        {/* Prototype Warning Pill */}
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
          <AlertTriangle size={16} className="shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            <strong>Academic Prototype:</strong> Not clinically validated for diagnostic use.
          </span>
        </div>
      </div>

      {/* ───── METRICS OVERVIEW (6 KEY METRICS) ───── */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Core Performance Metrics
          </h2>
          <span className="text-xs text-slate-400">Evaluated on Held-Out Test Set (No Data Leakage)</span>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {/* Accuracy */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131920]">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Overall Accuracy
            </p>
            <h3 className="mt-2 text-2xl font-black text-blue-600 dark:text-blue-400">
              {(overallMetrics.accuracy * 100).toFixed(2)}%
            </h3>
            <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5 font-medium">
              <ArrowUpRight size={13} />
              +{(baselineComparison.accuracyDelta * 100).toFixed(2)}% vs baseline
            </p>
          </div>

          {/* Balanced Accuracy */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131920]">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Balanced Accuracy
            </p>
            <h3 className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
              {(overallMetrics.balancedAccuracy * 100).toFixed(2)}%
            </h3>
            <p className="mt-1 text-[11px] text-slate-400">
              Macro recall average
            </p>
          </div>

          {/* Weighted F1 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131920]">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Weighted F1-Score
            </p>
            <h3 className="mt-2 text-2xl font-black text-violet-600 dark:text-violet-400">
              {(overallMetrics.weightedF1 * 100).toFixed(2)}%
            </h3>
            <p className="mt-1 text-[11px] text-slate-400">
              Adjusted for support
            </p>
          </div>

          {/* Macro F1 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131920]">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Macro F1-Score
            </p>
            <h3 className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
              {(overallMetrics.macroF1 * 100).toFixed(2)}%
            </h3>
            <p className="mt-1 text-[11px] text-slate-400">
              Unweighted mean
            </p>
          </div>

          {/* Macro Precision */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131920]">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Macro Precision
            </p>
            <h3 className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
              {(overallMetrics.macroPrecision * 100).toFixed(2)}%
            </h3>
            <p className="mt-1 text-[11px] text-slate-400">
              Across all 11 bins
            </p>
          </div>

          {/* Macro Recall */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131920]">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Macro Recall
            </p>
            <h3 className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
              {(overallMetrics.macroRecall * 100).toFixed(2)}%
            </h3>
            <p className="mt-1 text-[11px] text-slate-400">
              Sensitivity mean
            </p>
          </div>
        </div>
      </section>

      {/* ───── BASELINE COMPARISON ───── */}
      <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-[#131920]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                <TrendingUp size={16} />
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Model vs. Majority-Class Baseline
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              A standard machine learning comparison against the zero-rule classifier that blindly predicts the most frequent class (<strong>&ldquo;{baselineComparison.majorityClassLabel}&rdquo;</strong>).
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-2 dark:bg-slate-900/60">
            <span className="text-xs text-slate-400">Majority Class Frequency:</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {(baselineComparison.metrics.accuracy * 100).toFixed(2)}%
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Accuracy Comparison Bar */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Accuracy Comparison</span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                +{(baselineComparison.accuracyDelta * 100).toFixed(2)}% Improvement
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span className="font-medium text-blue-600 dark:text-blue-400">XGBoost Classifier</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {(overallMetrics.accuracy * 100).toFixed(2)}%
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600"
                    style={{ width: `${overallMetrics.accuracy * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>Majority-Class Baseline (&ldquo;{baselineComparison.majorityClassLabel}&rdquo;)</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    {(baselineComparison.metrics.accuracy * 100).toFixed(2)}%
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-slate-400 dark:bg-slate-600"
                    style={{ width: `${baselineComparison.metrics.accuracy * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Weighted F1 Comparison Bar */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Weighted F1-Score Comparison</span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                +{(baselineComparison.weightedF1Delta * 100).toFixed(2)}% Improvement
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span className="font-medium text-violet-600 dark:text-violet-400">XGBoost Classifier</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {(overallMetrics.weightedF1 * 100).toFixed(2)}%
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-600"
                    style={{ width: `${overallMetrics.weightedF1 * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>Majority Baseline</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    {(baselineComparison.metrics.weightedF1 * 100).toFixed(2)}%
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-slate-400 dark:bg-slate-600"
                    style={{ width: `${baselineComparison.metrics.weightedF1 * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───── PER-CLASS PERFORMANCE TABLE ───── */}
      <section className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#131920] overflow-hidden">
        <div className="border-b border-slate-100 p-6 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">
              <BarChart2 size={16} />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Per-Class Classification Report
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Precision, Recall, F1-Score, and test set representation across all 11 patient length-of-stay bins.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
              <tr>
                <th className="px-6 py-3.5">Class / Stay Duration</th>
                <th className="px-6 py-3.5 text-right">Support</th>
                <th className="px-6 py-3.5 text-right">% of Test Data</th>
                <th className="px-6 py-3.5 text-right">Precision</th>
                <th className="px-6 py-3.5 text-right">Recall</th>
                <th className="px-6 py-3.5 text-right">F1-Score</th>
                <th className="px-6 py-3.5 text-center">Sensitivity Tier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-medium">
              {perClassPerformance.map((row: PerClassRow) => {
                const isDominant = row.percentageOfTestSet > 20;
                const isRare = row.percentageOfTestSet < 2;

                return (
                  <tr
                    key={row.classIndex}
                    className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {row.classIndex}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {row.label}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-700 dark:text-slate-300">
                      {row.support.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-500 dark:text-slate-400">
                      {row.percentageOfTestSet}%
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-slate-800 dark:text-slate-200">
                      {(row.precision * 100).toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-slate-800 dark:text-slate-200">
                      {(row.recall * 100).toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 text-right font-mono font-bold text-blue-600 dark:text-blue-400">
                      {(row.f1Score * 100).toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 text-center">
                      {isDominant ? (
                        <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                          Primary Class
                        </span>
                      ) : isRare ? (
                        <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                          Rare Tail Class
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                          Moderate Volume
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* ───── CONFUSION MATRIX HEATMAP ───── */}
      <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-[#131920]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                <Grid size={16} />
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                11&times;11 Confusion Matrix
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Rows represent Actual ground truth stays; Columns represent Predicted stays. Blue diagonal = correct classifications.
            </p>
          </div>

          {/* Toggle View */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
            <button
              onClick={() => setMatrixView("percentages")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                matrixView === "percentages"
                  ? "bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
              }`}
            >
              <Percent size={13} />
              Row % (Recall)
            </button>
            <button
              onClick={() => setMatrixView("counts")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                matrixView === "counts"
                  ? "bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
              }`}
            >
              <Sliders size={13} />
              Raw Counts (#)
            </button>
          </div>
        </div>

        {/* Matrix Grid */}
        <div className="mt-6 overflow-x-auto pb-2">
          <div className="min-w-[800px]">
            {/* Column headers (Predicted) */}
            <div className="mb-2 text-center text-xs font-bold uppercase tracking-wider text-slate-400">
              Predicted Length of Stay &rarr;
            </div>

            <div className="grid grid-cols-[140px_repeat(11,1fr)] gap-1 text-xs">
              {/* Top-left empty cell */}
              <div className="flex items-center justify-end pr-2 text-[11px] font-bold text-slate-400">
                Actual &darr;
              </div>

              {/* Header abbreviations */}
              {classLabels.map((lbl) => (
                <div
                  key={lbl}
                  className="rounded bg-slate-100 p-1 text-center font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300 truncate"
                  title={`Predicted: ${lbl}`}
                >
                  {lbl.replace(" Days", "").replace("More than ", ">")}
                </div>
              ))}

              {/* Matrix Rows */}
              {confusionMatrix.rawCounts.map((row: number[], actualIdx: number) => {
                const actualLabel = classLabels[actualIdx];

                return (
                  <div key={actualLabel} className="contents">
                    {/* Row Label */}
                    <div
                      className="flex items-center pr-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300 truncate"
                      title={`Actual: ${actualLabel}`}
                    >
                      {actualLabel}
                    </div>

                    {/* Matrix Cells */}
                    {row.map((count: number, predIdx: number) => {
                      const isDiagonal = actualIdx === predIdx;
                      const percentage = confusionMatrix.normalizedPercentages[actualIdx][predIdx];
                      const displayVal =
                        matrixView === "percentages"
                          ? `${percentage.toFixed(0)}%`
                          : count.toLocaleString();

                      const cellColor = getCellColor(
                        matrixView === "percentages" ? percentage : count,
                        isDiagonal,
                        matrixView === "percentages" ? 100 : maxRawCount
                      );

                      return (
                        <div
                          key={predIdx}
                          onMouseEnter={() =>
                            setSelectedCell({
                              actual: actualLabel,
                              predicted: classLabels[predIdx],
                              value: count,
                              percentage,
                            })
                          }
                          className={`flex h-9 items-center justify-center rounded cursor-pointer transition-transform hover:scale-105 hover:z-10 text-[11px] font-mono ${cellColor}`}
                          title={`Actual: ${actualLabel}\nPredicted: ${classLabels[predIdx]}\nCount: ${count.toLocaleString()} (${percentage}%)`}
                        >
                          {displayVal}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Cell Inspector */}
        {selectedCell && (
          <div className="mt-4 flex flex-wrap items-center justify-between rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-xs text-blue-900 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-200">
            <div className="flex items-center gap-2">
              <Info size={14} className="text-blue-600 dark:text-blue-400" />
              <span>
                <strong>Actual:</strong> {selectedCell.actual} &rarr;{" "}
                <strong>Predicted:</strong> {selectedCell.predicted}
              </span>
            </div>
            <div className="flex items-center gap-3 font-semibold">
              <span>Patient Count: {selectedCell.value.toLocaleString()}</span>
              <span>Class Share: {selectedCell.percentage}%</span>
            </div>
          </div>
        )}
      </section>

      {/* ───── METHODOLOGY & LIMITATIONS ───── */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Evaluation Methodology */}
        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-[#131920]">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <Database size={16} />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Evaluation Methodology
            </h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            To ensure zero data leakage and authentic reproducibility, the model was evaluated exclusively on a held-out test partition using standard protocols:
          </p>

          <ul className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 size={15} className="mt-0.5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span><strong>80/20 Train-Test Split:</strong> Exactly 254,750 training episodes and 63,688 unseen test episodes (seed: 42).</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 size={15} className="mt-0.5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span><strong>Preserved Model Artifacts:</strong> Inference was performed using the deployed <code>xgboost_model.pkl</code> without retraining or fine-tuning.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 size={15} className="mt-0.5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span><strong>Identical Preprocessing:</strong> Label encoders for Age and Illness Severity and 39 one-hot features matched the production pipeline.</span>
            </li>
          </ul>
        </div>

        {/* Known Limitations */}
        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-[#131920]">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
              <AlertTriangle size={16} />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Model Limitations &amp; Risks
            </h2>
          </div>
          <div className="mt-3 space-y-2">
            {limitations.map((lim: string, idx: number) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                <span>{lim}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── CLINICAL DISCLAIMER BANNER ───── */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-6 dark:border-blue-500/20 dark:bg-blue-500/10">
        <div className="flex items-start gap-3">
          <Activity size={20} className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400" />
          <div className="text-xs leading-relaxed text-blue-800 dark:text-blue-200">
            <strong className="block text-sm font-bold text-blue-900 dark:text-blue-100 mb-1">
              Operational Decision Support Only · Not for Clinical Diagnosis
            </strong>
            
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelEvaluation;
