import {
  AlertCircle,
  Clock,
  Download,
  Eye,
  FileText,
  History,
  Loader2,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { useNavigate } from "react-router-dom";
import {
  fetchPredictionHistory,
  type PredictionHistoryItem,
} from "../utils/api";
import { generateHistoryPdf } from "../utils/pdfGenerator";

const PredictionHistory = () => {
  const [history, setHistory] = useState<PredictionHistoryItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [latestTime, setLatestTime] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Selected item for the Details Modal
  const [selectedRecord, setSelectedRecord] =
    useState<PredictionHistoryItem | null>(null);

  // PDF Export Feedback State
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const [, startTransition] = useTransition();
  const navigate = useNavigate();

  // Load history from backend
  const loadHistory = async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const res = await fetchPredictionHistory(1000);
      if (res.success) {
        startTransition(() => {
          setHistory(res.history);
          setTotalCount(res.total);
          setLatestTime(res.latestTimestamp);
        });
      } else {
        setError(res.error || "Unable to fetch prediction history.");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to connect to history service."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  // Handle PDF Export
  const handleExportPdf = () => {
    if (history.length === 0) return;
    try {
      setIsExporting(true);
      setExportNotice(null);
      generateHistoryPdf(history);
      setExportNotice("PDF report generated and downloaded successfully.");
      setTimeout(() => setExportNotice(null), 4000);
    } catch (err) {
      setExportNotice(
        err instanceof Error ? err.message : "Failed to generate PDF."
      );
    } finally {
      setIsExporting(false);
    }
  };

  // Format date and time cleanly
  const formatDateTime = (ts?: string | null) => {
    if (!ts) return "—";
    try {
      // Handles both "YYYY-MM-DD HH:MM:SS" and ISO strings
      const date = new Date(ts.includes("T") ? ts : ts.replace(" ", "T"));
      if (isNaN(date.getTime())) return ts;
      return date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return ts;
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* ───── PAGE HEADING & TOP ACTIONS ───── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Prediction History
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            View and review your previous patient stay predictions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadHistory(true)}
            disabled={loading || refreshing}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 dark:border-[#1e2942] dark:bg-[#101a33] dark:text-slate-300 dark:hover:bg-[#18233c] disabled:opacity-50"
            title="Refresh history"
            aria-label="Refresh history"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin text-[#0e6e60]" : ""}
            />
          </button>

          <button
            onClick={handleExportPdf}
            disabled={history.length === 0 || isExporting}
            className="flex items-center gap-2 rounded-xl bg-[#0e6e60] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0a574c] disabled:cursor-not-allowed disabled:opacity-50"
            title={
              history.length === 0
                ? "No predictions recorded to export"
                : "Export full history as PDF"
            }
          >
            {isExporting ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Download size={15} />
            )}
            Export History as PDF
          </button>
        </div>
      </div>

      {/* ───── EXPORT FEEDBACK NOTICE ───── */}
      {exportNotice && (
        <div className="flex items-center gap-2.5 rounded-xl border border-[#D2EFE0] bg-[#EAF8F0] px-4 py-3 text-xs font-medium text-[#0e6e60] dark:border-teal-800/40 dark:bg-teal-950/30 dark:text-teal-300">
          <FileText size={15} className="shrink-0" />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* ───── ERROR STATE ───── */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-600" />
          <div className="flex-1">
            <strong className="block font-bold">Prediction History Error</strong>
            <span>{error}</span>
          </div>
          <button
            onClick={() => loadHistory()}
            className="text-xs font-bold text-red-700 underline hover:text-red-900 dark:text-red-300"
          >
            Retry
          </button>
        </div>
      )}

      {/* ───── SUMMARY CARDS (EXACTLY TWO CARDS) ───── */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* Card 1: Total Predictions */}
        <div className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition dark:border-[#1e2942] dark:bg-[#101a33]">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#D2EFE0] bg-[#EAF8F0] text-[#0e6e60] dark:border-teal-800/40 dark:bg-teal-950/40 dark:text-teal-300">
            <History size={22} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              Total Predictions
            </p>
            <h3 className="mt-1 text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              {loading ? (
                <span className="inline-block h-6 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              ) : (
                totalCount.toLocaleString()
              )}
            </h3>
          </div>
        </div>

        {/* Card 2: Latest Prediction Time */}
        <div className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition dark:border-[#1e2942] dark:bg-[#101a33]">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#D2EFE0] bg-[#EAF8F0] text-[#0e6e60] dark:border-teal-800/40 dark:bg-teal-950/40 dark:text-teal-300">
            <Clock size={22} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              Latest Prediction Time
            </p>
            <h3 className="mt-1 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {loading ? (
                <span className="inline-block h-6 w-36 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              ) : latestTime ? (
                formatDateTime(latestTime)
              ) : (
                <span className="text-sm font-normal text-slate-400">No predictions yet</span>
              )}
            </h3>
          </div>
        </div>
      </div>

      {/* ───── HISTORY TABLE ───── */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-[#1e2942] dark:bg-[#101a33]">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-[#1e2942]">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Prediction Records
          </h2>
          <span className="text-xs font-semibold text-[#0e6e60] dark:text-teal-400">
            {history.length} {history.length === 1 ? "record" : "records"}
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Loader2 size={30} className="animate-spin text-[#0e6e60]" />
            <p className="mt-3 text-sm font-medium">Loading prediction history...</p>
          </div>
        ) : history.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-slate-400 dark:border-[#1e2942] dark:bg-[#18233c] dark:text-slate-500">
              <History size={28} />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-800 dark:text-white">
              No Predictions Recorded Yet
            </h3>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Perform an individual patient stay inference or upload a bulk CSV batch.
              All successful predictions will be automatically saved here.
            </p>
            <button
              onClick={() => navigate("/prediction", { replace: true })}
              className="mt-5 flex items-center gap-2 rounded-xl bg-[#0e6e60] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0a574c]"
            >
              <Sparkles size={14} />
              Predict Patient Stay
            </button>
          </div>
        ) : (
          /* Table */
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-bold uppercase tracking-wider text-slate-500 dark:border-[#1e2942] dark:bg-[#0c152b] dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3.5">Patient / Reference</th>
                  <th className="px-6 py-3.5">Prediction Time</th>
                  <th className="px-6 py-3.5">Expected Stay</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-[#1e2942] dark:text-slate-300">
                {history.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedRecord(item)}
                    className="cursor-pointer transition hover:bg-slate-50/70 dark:hover:bg-[#18233c]/60"
                  >
                    {/* Patient / Reference */}
                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                          {item.referenceId || `PAT-${item.id}`}
                        </span>
                      </div>
                    </td>

                    {/* Prediction Time */}
                    <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-300">
                      {formatDateTime(item.predictionTimestamp)}
                    </td>

                    {/* Expected Stay */}
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center rounded-lg border border-[#D2EFE0] bg-[#EAF8F0] px-3 py-1 text-xs font-bold text-[#0e6e60] dark:border-teal-800/40 dark:bg-teal-950/40 dark:text-teal-300">
                        {item.predictedStay}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRecord(item);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-[#0e6e60] hover:text-[#0e6e60] dark:border-[#1e2942] dark:bg-[#18233c] dark:text-slate-300 dark:hover:border-teal-500/50 dark:hover:text-teal-300"
                      >
                        <Eye size={13} />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ───── PREDICTION DETAILS MODAL ───── */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-[#1e2942] dark:bg-[#101a33] sm:p-8 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-5 dark:border-[#1e2942]">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D2EFE0] bg-[#EAF8F0] text-[#0e6e60] dark:border-teal-800/40 dark:bg-teal-950/40 dark:text-teal-300">
                  <FileText size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Prediction Record Details
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Reference ID:{" "}
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {selectedRecord.referenceId}
                    </span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedRecord(null)}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#18233c] dark:hover:text-slate-200"
                aria-label="Close prediction details"
              >
                <X size={18} />
              </button>
            </div>

            {/* 1. Prediction Information Card */}
            <div className="mt-6 rounded-2xl border border-[#D2EFE0] bg-[#EAF8F0]/60 p-5 dark:border-teal-900/40 dark:bg-teal-950/30">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0e6e60] dark:text-teal-400">
                    Expected Patient Stay
                  </p>
                  <h4 className="mt-1 text-3xl font-black text-slate-900 dark:text-white">
                    {selectedRecord.predictedStay}
                  </h4>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Prediction Timestamp
                  </p>
                  <p className="mt-1 text-xs font-bold text-slate-800 dark:text-slate-200">
                    {formatDateTime(selectedRecord.predictionTimestamp)}
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Patient and Hospital Input Parameters */}
            <div className="mt-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Patient &amp; Hospital Input Parameters
              </h4>
              <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                Exact clinical attributes submitted during inference.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                {/* Hospital Code */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#1e2942] dark:bg-[#0c152b]">
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    Hospital Code
                  </span>
                  <p className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">
                    Hospital #{selectedRecord.inputs?.hospitalCode ?? "N/A"}
                  </p>
                </div>

                {/* Department */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#1e2942] dark:bg-[#0c152b]">
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    Department
                  </span>
                  <p className="mt-0.5 font-semibold capitalize text-slate-800 dark:text-slate-200">
                    {selectedRecord.inputs?.department || "N/A"}
                  </p>
                </div>

                {/* Ward Type */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#1e2942] dark:bg-[#0c152b]">
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    Ward Type
                  </span>
                  <p className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">
                    Ward {selectedRecord.inputs?.wardType || "N/A"}
                  </p>
                </div>

                {/* Admission Type */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#1e2942] dark:bg-[#0c152b]">
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    Admission Type
                  </span>
                  <p className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">
                    {selectedRecord.inputs?.admissionType || "N/A"}
                  </p>
                </div>

                {/* Severity of Illness */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#1e2942] dark:bg-[#0c152b]">
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    Severity of Illness
                  </span>
                  <p className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">
                    {selectedRecord.inputs?.severity || "N/A"}
                  </p>
                </div>

                {/* Age Group */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#1e2942] dark:bg-[#0c152b]">
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    Age Group
                  </span>
                  <p className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">
                    {selectedRecord.inputs?.ageGroup || "N/A"}
                  </p>
                </div>

                {/* Bed Grade */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#1e2942] dark:bg-[#0c152b]">
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    Bed Grade
                  </span>
                  <p className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">
                    Grade {selectedRecord.inputs?.bedGrade ?? "N/A"}
                  </p>
                </div>

                {/* Available Extra Rooms */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#1e2942] dark:bg-[#0c152b]">
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    Available Extra Rooms
                  </span>
                  <p className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">
                    {selectedRecord.inputs?.availableRooms ?? "N/A"}
                  </p>
                </div>

                {/* Visitors with Patient */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#1e2942] dark:bg-[#0c152b]">
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    Visitors with Patient
                  </span>
                  <p className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">
                    {selectedRecord.inputs?.visitors ?? "N/A"}
                  </p>
                </div>

                {/* City Code Patient */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#1e2942] dark:bg-[#0c152b]">
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    City Code Patient
                  </span>
                  <p className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">
                    {selectedRecord.inputs?.cityCodePatient ?? "N/A"}
                  </p>
                </div>

                {/* Admission Deposit */}
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-[#1e2942] dark:bg-[#0c152b]">
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    Admission Deposit
                  </span>
                  <p className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">
                    ₹{Number(selectedRecord.inputs?.admissionDeposit ?? 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="mt-8 flex justify-end border-t border-slate-100 pt-5 dark:border-[#1e2942]">
              <button
                onClick={() => setSelectedRecord(null)}
                className="rounded-xl border border-slate-200 px-6 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-[#1e2942] dark:bg-[#18233c] dark:text-slate-200 dark:hover:bg-[#202d4d]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictionHistory;
