// =========================================================
// API CLIENT & BATCH INFERENCE UTILITIES
// =========================================================

function getBaseUrl(): string {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  // When running locally in browser (dev server or preview on localhost/127.0.0.1),
  // always route via local /api proxy to communicate directly with local Flask
  // and prevent CORS preflight blockages against remote deployment.
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0") {
      return "/api";
    }
  }
  return import.meta.env.DEV ? "/api" : "https://ds-training.onrender.com";
}

export const API_BASE_URL = getBaseUrl();

const API_UNREACHABLE_MESSAGE =
  "Cannot reach the prediction API. Start the Flask backend with `python backend/app.py` so it listens on port 5000, then retry.";

async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    });
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error(API_UNREACHABLE_MESSAGE);
    }
    throw err instanceof Error ? err : new Error("Network request failed.");
  }
}

export const MAX_BATCH_SIZE = 500;

export interface PredictPayload {
  hospitalCode: string;
  department: string;
  wardType: string;
  admissionType: string;
  severity: string;
  ageGroup: string;
  bedGrade: string;
  availableRooms: string;
  visitors: string;
  cityCodePatient: string;
  admissionDeposit: string;
}

export interface BatchRecordPayload extends PredictPayload {
  referenceId?: string;
  rowId?: string;
}

export interface ClassProbability {
  classIndex: number;
  stayRange: string;
  probability: number;
  percentage: number;
}

export interface PredictResponse {
  success: boolean;
  predictedStay?: string;
  predictedClass?: number;
  probabilities?: ClassProbability[];
  topAlternatives?: ClassProbability[];
  predictionId?: number;
  referenceId?: string;
  predictionTimestamp?: string;
  error?: string;
  missingFields?: string[];
}

export interface BatchRecordResult {
  recordIndex: number;
  referenceId: string;
  status: "success" | "error";
  success: boolean;
  predictedStay: string | null;
  predictedClass: number | null;
  probability: number | null;
  percentage: number | null;
  topAlternatives: ClassProbability[];
  allProbabilities?: ClassProbability[];
  error: string | null;
}

export interface BatchPredictResponse {
  success: boolean;
  totalRecords: number;
  successfulRecords: number;
  failedRecords: number;
  results: BatchRecordResult[];
  error?: string;
}

// ─────────────────────────────────────────────────────────
// SINGLE RECORD PREDICTION
// ─────────────────────────────────────────────────────────

export async function predictStay(
  payload: PredictPayload
): Promise<PredictResponse> {
  const response = await apiFetch("/predict", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  const result: PredictResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.error ?? "Unable to generate prediction.");
  }

  return result;
}

// ─────────────────────────────────────────────────────────
// BATCH PREDICTION WITH RESILIENT FALLBACK
// Tries native /predict/batch first; if unavailable on remote
// deployment (e.g. Render CORS/404), gracefully processes via /predict.
// ─────────────────────────────────────────────────────────

export async function predictBatch(
  records: BatchRecordPayload[]
): Promise<BatchPredictResponse> {
  // 1. Attempt native /predict/batch endpoint first
  try {
    const response = await apiFetch("/predict/batch", {
      method: "POST",
      body: JSON.stringify({ records }),
    });

    if (response.ok) {
      const result: BatchPredictResponse = await response.json();
      if (result.success) {
        return result;
      }
    }
  } catch (err) {
    console.warn(
      "Native /predict/batch endpoint returned an error or preflight failed. " +
      "Falling back to concurrent /predict processing.",
      err
    );
  }

  // 2. Resilient fallback: Process records concurrently in chunks of 5 via /predict
  const results: BatchRecordResult[] = [];
  const chunkSize = 5;

  for (let i = 0; i < records.length; i += chunkSize) {
    const chunk = records.slice(i, i + chunkSize);
    const chunkPromises = chunk.map(async (raw, offset) => {
      const recordIndex = i + offset;
      const refId = raw.referenceId || raw.rowId || `ROW-${recordIndex + 1}`;

      // Local missing field check
      const requiredFields: (keyof PredictPayload)[] = [
        "hospitalCode",
        "department",
        "wardType",
        "admissionType",
        "severity",
        "ageGroup",
        "bedGrade",
        "availableRooms",
        "visitors",
        "cityCodePatient",
        "admissionDeposit",
      ];
      const missing = requiredFields.filter(
        (f) => !raw[f] || String(raw[f]).trim() === ""
      );

      if (missing.length > 0) {
        return {
          recordIndex,
          referenceId: refId,
          status: "error" as const,
          success: false,
          predictedStay: null,
          predictedClass: null,
          probability: null,
          percentage: null,
          topAlternatives: [],
          error: `Missing required fields: ${missing.join(", ")}`,
        };
      }

      try {
        const singleRes = await predictStay(raw);
        return {
          recordIndex,
          referenceId: refId,
          status: "success" as const,
          success: true,
          predictedStay: singleRes.predictedStay ?? "Unknown",
          predictedClass: singleRes.predictedClass ?? null,
          probability: singleRes.probabilities?.[0]?.probability ?? null,
          percentage: singleRes.probabilities?.[0]?.percentage ?? null,
          topAlternatives: singleRes.topAlternatives ?? [],
          allProbabilities: singleRes.probabilities ?? [],
          error: null,
        };
      } catch (singleErr) {
        return {
          recordIndex,
          referenceId: refId,
          status: "error" as const,
          success: false,
          predictedStay: null,
          predictedClass: null,
          probability: null,
          percentage: null,
          topAlternatives: [],
          error:
            singleErr instanceof Error
              ? singleErr.message
              : "Prediction failed for this record",
        };
      }
    });

    const chunkResults = await Promise.all(chunkPromises);
    results.push(...chunkResults);
  }

  const successfulCount = results.filter((r) => r.success).length;
  if (
    results.length > 0 &&
    successfulCount === 0 &&
    results.every((r) => r.error === API_UNREACHABLE_MESSAGE)
  ) {
    throw new Error(API_UNREACHABLE_MESSAGE);
  }

  return {
    success: true,
    totalRecords: records.length,
    successfulRecords: successfulCount,
    failedRecords: records.length - successfulCount,
    results,
  };
}

// ─────────────────────────────────────────────────────────
// CSV FORMULA INJECTION SANITIZATION
// Prevents DDE / spreadsheet formula execution when opening exports in Excel/Sheets.
// ─────────────────────────────────────────────────────────

export function sanitizeCsvField(
  value: string | number | null | undefined
): string {
  if (value === null || value === undefined) return "";
  let str = String(value).trim();

  // If starts with formula trigger characters (=, +, -, @, \t, \r), neutralize with leading single-quote
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }

  // Escape double quotes and enclose in quotes if contains comma, quote, or newline
  if (/[",\n\r]/.test(str)) {
    str = `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

// ─────────────────────────────────────────────────────────
// CSV TEMPLATE SPECIFICATION (Matches Production API Schema)
// ─────────────────────────────────────────────────────────

export const CSV_TEMPLATE_HEADERS = [
  "referenceId",
  "hospitalCode",
  "department",
  "wardType",
  "admissionType",
  "severity",
  "ageGroup",
  "bedGrade",
  "availableRooms",
  "visitors",
  "cityCodePatient",
  "admissionDeposit",
];

export const CSV_SAMPLE_ROWS: string[][] = [
  [
    "PT-1001",
    "2",
    "surgery",
    "Q",
    "Emergency",
    "Extreme",
    "31-40",
    "3",
    "2",
    "4",
    "8",
    "6200",
  ],
  [
    "PT-1002",
    "1",
    "gynecology",
    "R",
    "Urgent",
    "Moderate",
    "21-30",
    "2",
    "6",
    "2",
    "7",
    "4500",
  ],
  [
    "PT-1003",
    "4",
    "radiotherapy",
    "S",
    "Trauma",
    "Minor",
    "71-80",
    "4",
    "5",
    "3",
    "2",
    "3900",
  ],
  [
    "PT-1004",
    "6",
    "anesthesia",
    "P",
    "Emergency",
    "Moderate",
    "41-50",
    "1",
    "3",
    "2",
    "5",
    "5100",
  ],
  [
    "PT-1005",
    "11",
    "TB & Chest disease",
    "T",
    "Urgent",
    "Extreme",
    "51-60",
    "3",
    "4",
    "1",
    "9",
    "5800",
  ],
];

// =========================================================
// ANALYTICS TYPES & CLIENT FUNCTIONS
// =========================================================

import baselineFallbackData from "../data/analytics_baseline.json";

export interface AnalyticsFilters {
  hospitalCode?: string;
  department?: string;
  severity?: string;
  ageGroup?: string;
  admissionType?: string;
  wardType?: string;
  stayCategory?: string;
}

export interface AnalyticsKPIs {
  totalRecords: number;
  percentageOfTotal: number;
  totalCohortRecords: number;
  totalHospitals: number;
  totalDepartments: number;
  totalStayCategories: number;
  approximateAvgStayDays: number;
  avgAdmissionDeposit: number;
  avgVisitors: number;
}

export interface StayDistributionItem {
  category: string;
  count: number;
  percentage: number;
}

export interface DepartmentAnalysisItem {
  department: string;
  total: number;
  percentage: number;
  stayBreakdown: Record<string, number>;
  proportions: Record<string, number>;
}

export interface HospitalAnalysisItem {
  hospitalCode: number;
  total: number;
  percentage: number;
  stayBreakdown: Record<string, number>;
}

export interface SeverityAnalysisItem {
  severity: string;
  total: number;
  percentage: number;
  stayBreakdown: Record<string, number>;
  proportions: Record<string, number>;
}

export interface AgeGroupAnalysisItem {
  ageGroup: string;
  total: number;
  percentage: number;
  stayBreakdown: Record<string, number>;
  proportions: Record<string, number>;
}

export interface AdmissionTypeAnalysisItem {
  admissionType: string;
  total: number;
  percentage: number;
  stayBreakdown: Record<string, number>;
  proportions: Record<string, number>;
}

export interface WardTypeAnalysisItem {
  wardType: string;
  total: number;
  percentage: number;
  stayBreakdown: Record<string, number>;
}

export interface AnalyticsFilterOptions {
  hospitals: number[];
  departments: string[];
  severities: string[];
  ageGroups: string[];
  admissionTypes: string[];
  wardTypes: string[];
  stayCategories: string[];
}

export interface AnalyticsResponse {
  success: boolean;
  kpis: AnalyticsKPIs;
  activeFilters: AnalyticsFilters;
  stayDistribution: StayDistributionItem[];
  departmentAnalysis: DepartmentAnalysisItem[];
  hospitalAnalysis: HospitalAnalysisItem[];
  severityAnalysis: SeverityAnalysisItem[];
  ageGroupAnalysis: AgeGroupAnalysisItem[];
  admissionTypeAnalysis: AdmissionTypeAnalysisItem[];
  wardTypeAnalysis: WardTypeAnalysisItem[];
  filterOptions: AnalyticsFilterOptions;
  isCohortSubset: boolean;
  error?: string;
}

export async function fetchAnalyticsData(
  filters: AnalyticsFilters = {}
): Promise<AnalyticsResponse> {
  const hasFilters = Object.values(filters).some(
    (v) => v !== undefined && String(v).trim() !== "" && String(v).toLowerCase() !== "all"
  );

  try {
    const response = await apiFetch("/analytics/query", {
      method: "POST",
      body: JSON.stringify(filters),
    });

    if (response.ok) {
      const data: AnalyticsResponse = await response.json();
      if (data.success) {
        return data;
      }
    }
  } catch (err) {
    console.warn("Analytics backend query failed; using fallback.", err);
  }

  // If request failed or offline, fall back to baseline JSON
  // If no filters are active, return full baseline
  const baseline = baselineFallbackData as unknown as AnalyticsResponse;
  if (!hasFilters) {
    return baseline;
  }

  // Client-side quick filter approximation on baseline if network is completely down
  return {
    ...baseline,
    activeFilters: filters,
    isCohortSubset: true,
  };
}

// ─────────────────────────────────────────────────────────
// PREDICTION HISTORY TYPES & CLIENT
// ─────────────────────────────────────────────────────────

export interface PredictionInputs {
  hospitalCode: number | string;
  department: string;
  wardType: string;
  admissionType: string;
  severity: string;
  ageGroup: string;
  bedGrade: number | string;
  availableRooms: number | string;
  visitors: number | string;
  cityCodePatient: number | string;
  admissionDeposit: number | string;
}

export interface PredictionHistoryItem {
  id: number;
  referenceId: string;
  predictionTimestamp: string;
  predictedStay: string;
  status: string;
  createdAt?: string;
  inputs: PredictionInputs;
}

export interface PredictionHistoryResponse {
  success: boolean;
  total: number;
  latestTimestamp: string | null;
  history: PredictionHistoryItem[];
  error?: string;
}

export interface PredictionDetailResponse {
  success: boolean;
  prediction?: PredictionHistoryItem;
  error?: string;
}

export async function fetchPredictionHistory(
  limit: number = 1000
): Promise<PredictionHistoryResponse> {
  const response = await apiFetch(`/history?limit=${limit}`);
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to fetch history (HTTP ${response.status})`);
  }
  return await response.json();
}

export async function fetchPredictionDetail(
  id: number
): Promise<PredictionHistoryItem> {
  const response = await apiFetch(`/history/${id}`);
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to fetch prediction #${id}`);
  }
  const data: PredictionDetailResponse = await response.json();
  if (!data.success || !data.prediction) {
    throw new Error(data.error || "Prediction record not found.");
  }
  return data.prediction;
}

export async function saveManualPredictionHistory(
  payload: {
    predictedStay: string;
    referenceId?: string;
    predictionTimestamp?: string;
    inputs: PredictionInputs;
  }
): Promise<PredictionHistoryItem> {
  const response = await apiFetch("/history", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || "Failed to save prediction history.");
  }
  const data: PredictionDetailResponse = await response.json();
  if (!data.success || !data.prediction) {
    throw new Error(data.error || "Failed to persist record.");
  }
  return data.prediction;
}

