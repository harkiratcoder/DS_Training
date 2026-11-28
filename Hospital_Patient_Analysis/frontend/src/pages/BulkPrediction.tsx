import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Search,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import { useState, useRef } from "react";
import {
  type BatchRecordPayload,
  type BatchRecordResult,
  CSV_SAMPLE_ROWS,
  CSV_TEMPLATE_HEADERS,
  MAX_BATCH_SIZE,
  predictBatch,
  sanitizeCsvField,
} from "../utils/api";

// =========================================================
// SIMPLE ROBUST CSV PARSER
// =========================================================

function parseCsv(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines = text
    .split(/\r\n|\n|\r/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }

  // Parse header line
  const headers = lines[0]
    .split(",")
    .map((h) => h.replace(/^["']|["']$/g, "").trim());

  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    // Regex matching CSV fields respecting quotes
    const regex = /(?:,|\n|^)("(?:(?:"")*[^"]*)*"|[^",\n]*|(?:\n|$))/g;
    const values: string[] = [];
    let match;
    const line = lines[i];

    while ((match = regex.exec(line)) !== null && values.length < headers.length) {
      let val = match[1] || "";
      if (val.startsWith('"') && val.endsWith('"')) {
        val = val.substring(1, val.length - 1).replace(/""/g, '"');
      }
      values.push(val.trim());
      if (regex.lastIndex >= line.length) break;
    }

    if (values.length > 0) {
      const rowObj: Record<string, string> = {};
      headers.forEach((hdr, idx) => {
        rowObj[hdr] = values[idx] ?? "";
      });
      rows.push(rowObj);
    }
  }

  return { headers, rows };
}

// =========================================================
// COMPONENT
// =========================================================

const BulkPrediction = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedRows, setParsedRows] = useState<Record<string, string>[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [missingHeaders, setMissingHeaders] = useState<string[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<BatchRecordResult[] | null>(null);
  const [filterMode, setFilterMode] = useState<"all" | "success" | "error">("all");
  const [searchQuery, setSearchQuery] = useState("");

  // ── Download Template ──────────────────────────────────
  const handleDownloadTemplate = () => {
    const csvContent = [
      CSV_TEMPLATE_HEADERS.join(","),
      ...CSV_SAMPLE_ROWS.map((r) => r.map((c) => sanitizeCsvField(c)).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "staywise_patient_batch_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // ── Handle File Upload ─────────────────────────────────
  const handleFileProcess = (file: File) => {
    if (!file.name.endsWith(".csv")) {
      setFileError("Please upload a valid CSV file (.csv format).");
      return;
    }

    setFileError(null);
    setFileName(file.name);
    setResults(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (!text || text.trim().length === 0) {
        setFileError("The uploaded CSV file is empty.");
        setParsedRows([]);
        return;
      }

      const { headers: parsedHeaders, rows } = parseCsv(text);

      if (rows.length === 0) {
        setFileError("No patient records found in CSV file.");
        setParsedRows([]);
        return;
      }

      // Check expected headers (referenceId is optional)
      const expected = CSV_TEMPLATE_HEADERS.filter((h) => h !== "referenceId");
      const missing = expected.filter((h) => !parsedHeaders.includes(h));

      setHeaders(parsedHeaders);
      setMissingHeaders(missing);
      setParsedRows(rows);

      if (rows.length > MAX_BATCH_SIZE) {
        setFileError(
          `Batch exceeds maximum limit of ${MAX_BATCH_SIZE} records (${rows.length} rows detected). Only the first ${MAX_BATCH_SIZE} will be submitted.`
        );
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  // ── Submit Batch to API ────────────────────────────────
  const handleRunBatch = async () => {
    if (parsedRows.length === 0) return;
    if (missingHeaders.length > 0) {
      setFileError(`Cannot submit: Missing required CSV columns: ${missingHeaders.join(", ")}`);
      return;
    }

    try {
      setLoading(true);
      setFileError(null);

      // Limit to 500 rows
      const targetRows = parsedRows.slice(0, MAX_BATCH_SIZE);
      const payload: BatchRecordPayload[] = targetRows.map((r, i) => ({
        referenceId: r.referenceId || `ROW-${i + 1}`,
        hospitalCode: r.hospitalCode || "",
        department: r.department || "",
        wardType: r.wardType || "",
        admissionType: r.admissionType || "",
        severity: r.severity || "",
        ageGroup: r.ageGroup || "",
        bedGrade: r.bedGrade || "",
        availableRooms: r.availableRooms || "",
        visitors: r.visitors || "",
        cityCodePatient: r.cityCodePatient || "",
        admissionDeposit: r.admissionDeposit || "",
      }));

      const res = await predictBatch(payload);
      setResults(res.results);
    } catch (err) {
      setFileError(
        err instanceof Error
          ? err.message
          : "Batch prediction failed. Please ensure the backend server is reachable."
      );
    } finally {
      setLoading(false);
    }
  };

  // ── Reset Upload ───────────────────────────────────────
  const handleClear = () => {
    setFileName(null);
    setParsedRows([]);
    setHeaders([]);
    setMissingHeaders([]);
    setFileError(null);
    setResults(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Export Results as CSV (Protected against Formula Injection) ──
  const handleExportCsv = (onlyErrors: boolean = false) => {
    if (!results) return;

    const filtered = onlyErrors
      ? results.filter((r) => !r.success)
      : results;

    if (filtered.length === 0) return;

    const csvHeaders = [
      "RecordReference",
      "ProcessingStatus",
      "PredictedStay",
      "PredictedClass",
      "EstimatedProbability",
      "TopAlternative1",
      "TopAlternative2",
      "ErrorMessage",
    ];

    const csvRows = filtered.map((r) => [
      sanitizeCsvField(r.referenceId),
      sanitizeCsvField(r.status),
      sanitizeCsvField(r.predictedStay ?? "N/A"),
      sanitizeCsvField(r.predictedClass ?? "N/A"),
      sanitizeCsvField(r.percentage !== null ? `${r.percentage}%` : "N/A"),
      sanitizeCsvField(r.topAlternatives[0] ? `${r.topAlternatives[0].stayRange} (${r.topAlternatives[0].percentage}%)` : ""),
      sanitizeCsvField(r.topAlternatives[1] ? `${r.topAlternatives[1].stayRange} (${r.topAlternatives[1].percentage}%)` : ""),
      sanitizeCsvField(r.error ?? ""),
    ]);

    const csvContent = [
      csvHeaders.join(","),
      ...csvRows.map((row) => row.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      onlyErrors
        ? "staywise_batch_errors_only.csv"
        : "staywise_batch_predictions.csv"
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // ── Filtered Results ───────────────────────────────────
  const displayedResults = (results ?? []).filter((r) => {
    if (filterMode === "success" && !r.success) return false;
    if (filterMode === "error" && r.success) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const refMatch = r.referenceId.toLowerCase().includes(q);
      const stayMatch = (r.predictedStay ?? "").toLowerCase().includes(q);
      const errMatch = (r.error ?? "").toLowerCase().includes(q);
      return refMatch || stayMatch || errMatch;
    }
    return true;
  });

  const successfulCount = results?.filter((r) => r.success).length ?? 0;
  const errorCount = results?.filter((r) => !r.success).length ?? 0;

  return (
    <div className="space-y-8">
      {/* ───── PAGE HEADING ───── */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Bulk Patient Stay Prediction
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Upload CSV patient manifests to forecast length-of-stay across hospital cohorts in parallel.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleDownloadTemplate}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-blue-400"
          >
            <Download size={15} />
            Download CSV Template
          </button>
        </div>
      </div>

      {/* ───── CSV UPLOAD DROPZONE ───── */}
      {!fileName ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="group flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-200 bg-white p-12 text-center transition hover:border-blue-400 hover:bg-blue-50/20 dark:border-slate-800 dark:bg-[#131920] dark:hover:border-blue-500/40 cursor-pointer"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => e.target.files?.[0] && handleFileProcess(e.target.files[0])}
            accept=".csv"
            className="hidden"
          />
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition group-hover:scale-110 dark:bg-blue-500/10 dark:text-blue-400">
            <Upload size={30} />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-800 dark:text-white">
            Drag &amp; Drop Patient CSV File
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            or click to browse your local computer (CSV format, max {MAX_BATCH_SIZE} rows)
          </p>
          <div className="mt-5 flex items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
            <span>Required headers: hospitalCode, department, wardType, admissionType, severity...</span>
          </div>
        </div>
      ) : (
        /* ───── UPLOADED FILE STATUS BAR ───── */
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131920]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <FileSpreadsheet size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {fileName}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {parsedRows.length} patient records parsed · {headers.length} columns detected
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClear}
              disabled={loading}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Trash2 size={14} />
              Clear
            </button>
            <button
              onClick={handleRunBatch}
              disabled={loading || missingHeaders.length > 0}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-500/20 transition hover:from-blue-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Processing {parsedRows.length} Records...
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  Run Batch Predictions
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ───── FILE ERROR OR HEADER VALIDATION WARNING ───── */}
      {fileError && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-600" />
          <div>
            <strong className="block font-bold">
              {fileError.toLowerCase().includes("api") ||
              fileError.toLowerCase().includes("fetch")
                ? "Prediction Request Failed"
                : "File Parsing Notice"}
            </strong>
            {fileError}
          </div>
        </div>
      )}

      {missingHeaders.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
          <XCircle size={16} className="mt-0.5 shrink-0 text-red-600" />
          <div>
            <strong className="block font-bold">Missing Required Columns</strong>
            Your CSV is missing: <strong>{missingHeaders.join(", ")}</strong>. Please download the template to ensure column alignment.
          </div>
        </div>
      )}

      {/* ───── PRE-INFERENCE PREVIEW (FIRST 5 ROWS) ───── */}
      {parsedRows.length > 0 && !results && (
        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#131920] overflow-hidden">
          <div className="border-b border-slate-100 p-5 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Parsed Data Preview (First 5 of {parsedRows.length} Records)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Confirm columns before submitting to the XGBoost inference engine.
              </p>
            </div>
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Ready for Processing
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 uppercase text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">#</th>
                  {headers.map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {parsedRows.slice(0, 5).map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3 font-bold text-slate-400">{idx + 1}</td>
                    {headers.map((h) => (
                      <td key={h} className="px-4 py-3 text-slate-700 dark:text-slate-300 truncate max-w-[140px]">
                        {row[h] || <span className="text-slate-300 italic">empty</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ───── RESULTS SECTION ───── */}
      {results && (
        <div className="space-y-6">
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131920]">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Processed</span>
              <p className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
                {results.length} records
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131920]">
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <CheckCircle2 size={13} />
                Successfully Predicted
              </span>
              <p className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {successfulCount} records
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131920]">
              <span className="text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-1">
                <AlertCircle size={13} />
                Flagged / Row Errors
              </span>
              <p className="mt-1 text-2xl font-black text-red-600 dark:text-red-400">
                {errorCount} records
              </p>
            </div>
          </div>

          {/* Table Container */}
          <div className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#131920] overflow-hidden">
            {/* Table Controls Header */}
            <div className="border-b border-slate-100 p-5 dark:border-slate-800 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              {/* Filter Tabs */}
              <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800 text-xs">
                <button
                  onClick={() => setFilterMode("all")}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                    filterMode === "all"
                      ? "bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
                  }`}
                >
                  All ({results.length})
                </button>
                <button
                  onClick={() => setFilterMode("success")}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                    filterMode === "success"
                      ? "bg-white text-emerald-600 shadow-sm dark:bg-slate-700 dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
                  }`}
                >
                  Successful ({successfulCount})
                </button>
                <button
                  onClick={() => setFilterMode("error")}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                    filterMode === "error"
                      ? "bg-white text-red-600 shadow-sm dark:bg-slate-700 dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
                  }`}
                >
                  Errors ({errorCount})
                </button>
              </div>

              {/* Search & Export CTAs */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search reference or stay..."
                    className="h-8 rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>

                <button
                  onClick={() => handleExportCsv(false)}
                  className="flex items-center gap-1.5 rounded-xl border border-blue-600 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-100 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300"
                  title="Export all predictions with formula injection protection"
                >
                  <Download size={13} />
                  Export All (CSV)
                </button>

                {errorCount > 0 && (
                  <button
                    onClick={() => handleExportCsv(true)}
                    className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
                    title="Export only rejected rows for data correction"
                  >
                    <Download size={13} />
                    Export Errors ({errorCount})
                  </button>
                )}
              </div>
            </div>

            {/* Results Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 uppercase text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Patient Reference</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Predicted Stay</th>
                    <th className="px-5 py-3">Model Likelihood</th>
                    <th className="px-5 py-3">Runner-Up Alternative</th>
                    <th className="px-5 py-3">Diagnostics / Error</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-medium">
                  {displayedResults.map((r) => (
                    <tr key={r.recordIndex} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="px-5 py-3.5 font-bold text-slate-800 dark:text-slate-200">
                        {r.referenceId}
                      </td>
                      <td className="px-5 py-3.5">
                        {r.success ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                            <CheckCircle2 size={11} />
                            Success
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-300">
                            <AlertCircle size={11} />
                            Validation Error
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white">
                        {r.predictedStay ?? <span className="text-slate-400 font-normal">N/A</span>}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-blue-600 dark:text-blue-400 font-semibold">
                        {r.percentage !== null ? `${r.percentage}%` : "-"}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                        {r.topAlternatives && r.topAlternatives[0] ? (
                          <span>
                            {r.topAlternatives[0].stayRange} ({r.topAlternatives[0].percentage}%)
                          </span>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-red-600 dark:text-red-400">
                        {r.error || <span className="text-slate-300 dark:text-slate-600">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {displayedResults.length === 0 && (
                <div className="p-8 text-center text-xs text-slate-400">
                  No records match your filter criteria.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BulkPrediction;
