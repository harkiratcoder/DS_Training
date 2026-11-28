import { useState, useEffect, useMemo, useCallback } from "react";
import Plot from "react-plotly.js";
import {
  Filter,
  RotateCcw,
  Building2,
  Stethoscope,
  Clock,
  Users,
  AlertTriangle,
  Activity,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  fetchAnalyticsData,
  type AnalyticsFilters,
  type AnalyticsResponse,
  type StayDistributionItem,
  type DepartmentAnalysisItem,
  type HospitalAnalysisItem,
  type SeverityAnalysisItem,
  type AgeGroupAnalysisItem,
  type AdmissionTypeAnalysisItem,
} from "../utils/api";

const STAY_CATEGORIES = [
  "0-10", "11-20", "21-30", "31-40", "41-50",
  "51-60", "61-70", "71-80", "81-90", "91-100", "More than 100 Days",
];

const DEPARTMENT_COLORS: Record<string, string> = {
  gynecology: "#3B82F6",
  radiotherapy: "#8B5CF6",
  anesthesia: "#06B6D4",
  "TB & Chest disease": "#10B981",
  surgery: "#F59E0B",
};

const SEVERITY_COLORS: Record<string, string> = {
  Minor: "#10B981",
  Moderate: "#3B82F6",
  Extreme: "#EF4444",
};

const ADMISSION_COLORS: Record<string, string> = {
  Emergency: "#EF4444",
  Trauma: "#F59E0B",
  Urgent: "#8B5CF6",
};

const basePlotLayout = {
  autosize: true,
  paper_bgcolor: "transparent",
  plot_bgcolor: "transparent",
  font: { family: "Inter, -apple-system, sans-serif", color: "#94A3B8", size: 12 },
  margin: { l: 55, r: 25, t: 30, b: 60 },
};

const initialFilters: AnalyticsFilters = {
  hospitalCode: "",
  department: "",
  severity: "",
  ageGroup: "",
  admissionType: "",
  wardType: "",
  stayCategory: "",
};

export default function Analytics() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<AnalyticsFilters>(initialFilters);

  const [deptViewMode, setDeptViewMode] = useState<"count" | "percentage">("percentage");
  const [severityViewMode, setSeverityViewMode] = useState<"count" | "percentage">("percentage");
  const [selectedHospitalTab, setSelectedHospitalTab] = useState<"top10" | "all">("top10");

  const loadData = useCallback(async (activeFilters: AnalyticsFilters) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAnalyticsData(activeFilters);
      setData(res);
    } catch (err) {
      console.error("Failed to load analytics data:", err);
      setError("Unable to load analytics metrics from the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(filters);
  }, [filters, loadData]);

  const handleFilterChange = (key: keyof AnalyticsFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value === "all" ? "" : value }));
  };

  const handleResetFilters = () => setFilters(initialFilters);

  const activeFilterList = useMemo(() => {
    const list: { key: keyof AnalyticsFilters; label: string; value: string }[] = [];
    if (filters.hospitalCode) list.push({ key: "hospitalCode", label: "Hospital", value: `Hospital #${filters.hospitalCode}` });
    if (filters.department) list.push({ key: "department", label: "Department", value: filters.department });
    if (filters.severity) list.push({ key: "severity", label: "Severity", value: filters.severity });
    if (filters.ageGroup) list.push({ key: "ageGroup", label: "Age Group", value: `${filters.ageGroup} yrs` });
    if (filters.admissionType) list.push({ key: "admissionType", label: "Admission", value: filters.admissionType });
    if (filters.wardType) list.push({ key: "wardType", label: "Ward Type", value: `Ward ${filters.wardType}` });
    if (filters.stayCategory) list.push({ key: "stayCategory", label: "Stay Duration", value: `${filters.stayCategory} days` });
    return list;
  }, [filters]);

  const kpis = data?.kpis;
  const filterOptions = data?.filterOptions;

  const filterConfigs = [
    {
      key: "hospitalCode" as const,
      label: "Hospital",
      defaultLabel: "All Hospitals (32)",
      options: filterOptions?.hospitals?.map((h) => ({ value: String(h), label: `Hospital #${h}` })) ?? [],
    },
    {
      key: "department" as const,
      label: "Department",
      defaultLabel: "All Departments (5)",
      options: filterOptions?.departments?.map((d) => ({ value: d, label: d })) ?? [],
    },
    {
      key: "severity" as const,
      label: "Illness Severity",
      defaultLabel: "All Severities (3)",
      options: filterOptions?.severities?.map((s) => ({ value: s, label: s })) ?? [],
    },
    {
      key: "ageGroup" as const,
      label: "Age Cohort",
      defaultLabel: "All Ages (10 cohorts)",
      options: filterOptions?.ageGroups?.map((a) => ({ value: a, label: `${a} years` })) ?? [],
    },
    {
      key: "admissionType" as const,
      label: "Admission Type",
      defaultLabel: "All Admission Types",
      options: filterOptions?.admissionTypes?.map((adm) => ({ value: adm, label: adm })) ?? [],
    },
    {
      key: "wardType" as const,
      label: "Ward Type",
      defaultLabel: "All Wards (P-U)",
      options: filterOptions?.wardTypes?.map((w) => ({ value: w, label: `Ward ${w}` })) ?? [],
    },
    {
      key: "stayCategory" as const,
      label: "Stay Duration",
      defaultLabel: "All Categories (11)",
      options: filterOptions?.stayCategories?.map((cat) => ({ value: cat, label: `${cat} days` })) ?? [],
    },
  ];

  const kpiCards = [
    {
      label: "Labelled Records Analysed",
      value: kpis?.totalRecords?.toLocaleString() ?? "—",
      sub: `(${kpis?.percentageOfTotal ?? 100}% of cohort)`,
      foot: "Out of 318,438 total admissions",
      icon: Users,
      color: "bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
    },
    {
      label: "Hospitals Represented",
      value: kpis?.totalHospitals ?? "—",
      sub: "/ 32 facilities",
      foot: "Across regions X, Y, and Z",
      icon: Building2,
      color: "bg-violet-500/10 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400",
    },
    {
      label: "Clinical Departments",
      value: kpis?.totalDepartments ?? "—",
      sub: "/ 5 specialties",
      foot: "Gynecology, Radiotherapy, etc.",
      icon: Stethoscope,
      color: "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
    },
    {
      label: "Estimated Avg Stay",
      value: `~${kpis?.approximateAvgStayDays ?? "—"}`,
      sub: "days",
      foot: "11 binned categories (0–10 to >100)",
      icon: Clock,
      color: "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
    },
  ];

  return (
    <div className="space-y-8 pb-16">
      {/* Page Header */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1117] md:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white md:text-3xl">Stay Analytics</h1>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Explore historical patient stay patterns across hospitals, clinical departments, and patient demographics.
              Derived from 318,438 verified admissions to inform bed flow, resource allocation, and length-of-stay modeling.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/model-evaluation"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Model Evaluation
              <ArrowRight size={14} />
            </Link>
            <Link
              to="/prediction"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-500/20 transition hover:from-blue-700 hover:to-violet-700"
            >
              <Activity size={14} />
              Predict Patient Stay
            </Link>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-50 p-3 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-950/30 dark:text-red-300">
            <AlertTriangle size={15} className="shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1117]">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800/80 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
              <Filter size={15} />
            </div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Filter Cohort</h2>
            {activeFilterList.length > 0 && (
              <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-xs font-medium text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
                {activeFilterList.length} active
              </span>
            )}
          </div>
          {activeFilterList.length > 0 && (
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              <RotateCcw size={13} />
              Reset All Filters
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
          {filterConfigs.map((cfg) => (
            <div key={cfg.key}>
              <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">{cfg.label}</label>
              <select
                value={filters[cfg.key] || "all"}
                onChange={(e) => handleFilterChange(cfg.key, e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 transition focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="all">{cfg.defaultLabel}</option>
                {cfg.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          ))}
        </div>

        {activeFilterList.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Active Filters:</span>
            {activeFilterList.map((item) => (
              <span
                key={item.key}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300"
              >
                <span className="text-blue-500/70 dark:text-blue-400/70">{item.label}:</span>
                <span className="font-semibold">{item.value}</span>
                <button
                  onClick={() => handleFilterChange(item.key, "all")}
                  className="ml-0.5 rounded p-0.5 hover:bg-blue-500/20 dark:hover:bg-blue-400/20"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={idx} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1117]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{kpi.label}</span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${kpi.color}`}>
                  <Icon size={18} />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white md:text-3xl">{kpi.value}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{kpi.sub}</span>
              </div>
              <p className="mt-2 text-xs text-slate-500">{kpi.foot}</p>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {kpis?.totalRecords === 0 && !loading && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-[#0d1117]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400">
            <AlertTriangle size={28} />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">No Matching Historical Records Found</h3>
          <p className="mt-1.5 max-w-md mx-auto text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            There are no patient admissions in the dataset matching the active combination of filters.
          </p>
          <button
            onClick={handleResetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <RotateCcw size={14} />
            Reset All Filters
          </button>
        </div>
      )}

      {/* Chart 1: Stay Distribution */}
      {kpis && kpis.totalRecords > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1117]">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-blue-500" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Chart 1: Patient Stay Distribution</h2>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Patient volume and percentage share across all 11 standardized stay-duration tiers.
              </p>
            </div>
            <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">Peak: 21–30 Days (~27.5% of cohort)</div>
          </div>
          <div className="mt-4 h-[380px] w-full">
            <Plot
              data={[
                {
                  x: data?.stayDistribution.map((d: StayDistributionItem) => d.category),
                  y: data?.stayDistribution.map((d: StayDistributionItem) => d.count),
                  customdata: data?.stayDistribution.map((d: StayDistributionItem) => d.percentage),
                  type: "bar",
                  marker: {
                    color: data?.stayDistribution.map((_, idx) => (idx === 2 ? "#2563EB" : idx < 4 ? "#3B82F6" : idx < 7 ? "#6366F1" : "#8B5CF6")),
                    line: { color: "#1E40AF", width: 1 },
                  },
                  text: data?.stayDistribution.map((d: StayDistributionItem) => (d.count >= 1000 ? `${(d.count / 1000).toFixed(1)}k` : `${d.count}`)),
                  textposition: "outside",
                  textfont: { size: 11, color: "#94A3B8" },
                  hovertemplate: "<b>Stay Tier: %{x} Days</b><br>Patients: <b>%{y:,}</b><br>Cohort Share: <b>%{customdata}%</b><extra></extra>",
                },
              ]}
              layout={{
                ...basePlotLayout,
                xaxis: { title: { text: "Stay Duration Category (Days)", font: { size: 12, color: "#64748B" } }, tickangle: -25, gridcolor: "rgba(148, 163, 184, 0.1)" },
                yaxis: { title: { text: "Patient Admissions Count", font: { size: 12, color: "#64748B" } }, gridcolor: "rgba(148, 163, 184, 0.1)" },
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="h-full w-full"
            />
          </div>
        </div>
      )}

      {/* Chart 2: Department-Wise Stay Analysis */}
      {kpis && kpis.totalRecords > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1117]">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-violet-500" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Chart 2: Department-Wise Stay Analysis</h2>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Comparative stay profile across Gynecology, Radiotherapy, Anesthesia, TB & Chest, and Surgery.
              </p>
            </div>
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900">
              {(["percentage", "count"] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setDeptViewMode(mode)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    deptViewMode === mode ? "bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-400" : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
                  }`}
                >
                  {mode === "percentage" ? "Percentages (%)" : "Raw Counts"}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 h-[420px] w-full">
            <Plot
              data={(data?.departmentAnalysis ?? []).map((dept: DepartmentAnalysisItem) => ({
                x: STAY_CATEGORIES,
                y: deptViewMode === "percentage" ? STAY_CATEGORIES.map((cat) => dept.proportions?.[cat] ?? 0) : STAY_CATEGORIES.map((cat) => dept.stayBreakdown?.[cat] ?? 0),
                name: `${dept.department} (${dept.total.toLocaleString()})`,
                type: "bar",
                marker: { color: DEPARTMENT_COLORS[dept.department] ?? "#64748B" },
                hovertemplate: `<b>${dept.department}</b><br>Stay: %{x} Days<br>${deptViewMode === "percentage" ? "Share of Dept: <b>%{y:.1f}%</b>" : "Admissions: <b>%{y:,}</b>"}<extra></extra>`,
              }))}
              layout={{
                ...basePlotLayout,
                barmode: "group",
                legend: { orientation: "h", y: -0.25, x: 0, font: { size: 11, color: "#94A3B8" } },
                xaxis: { title: { text: "Stay Duration Category", font: { size: 12, color: "#64748B" } }, tickangle: -20, gridcolor: "rgba(148, 163, 184, 0.1)" },
                yaxis: { title: { text: deptViewMode === "percentage" ? "Percentage of Department (%)" : "Admissions Count", font: { size: 12, color: "#64748B" } }, gridcolor: "rgba(148, 163, 184, 0.1)" },
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="h-full w-full"
            />
          </div>
        </div>
      )}

      {/* Chart 4 & Chart 6 (Two Columns) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Severity */}
        {kpis && kpis.totalRecords > 0 && (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1117]">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">Chart 4: Illness Severity Analysis</h2>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Compare stay duration distribution across Minor, Moderate, and Extreme illness severity.</p>
              </div>
              <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900">
                {(["percentage", "count"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setSeverityViewMode(mode)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      severityViewMode === mode ? "bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-400" : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {mode === "percentage" ? "%" : "Count"}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 h-[360px] w-full">
              <Plot
                data={(data?.severityAnalysis ?? []).map((sev: SeverityAnalysisItem) => ({
                  x: STAY_CATEGORIES,
                  y: severityViewMode === "percentage" ? STAY_CATEGORIES.map((cat) => sev.proportions?.[cat] ?? 0) : STAY_CATEGORIES.map((cat) => sev.stayBreakdown?.[cat] ?? 0),
                  name: `${sev.severity} (${sev.total.toLocaleString()})`,
                  type: "bar",
                  marker: { color: SEVERITY_COLORS[sev.severity] ?? "#64748B" },
                  hovertemplate: `<b>${sev.severity} Severity</b><br>Stay: %{x} Days<br>${severityViewMode === "percentage" ? "Share: <b>%{y:.1f}%</b>" : "Patients: <b>%{y:,}</b>"}<extra></extra>`,
                }))}
                layout={{
                  ...basePlotLayout,
                  barmode: "group",
                  legend: { orientation: "h", y: -0.28, x: 0, font: { size: 11, color: "#94A3B8" } },
                  xaxis: { title: { text: "Stay Category (Days)", font: { size: 11, color: "#64748B" } }, tickangle: -25, gridcolor: "rgba(148, 163, 184, 0.1)" },
                  yaxis: { title: { text: severityViewMode === "percentage" ? "Cohort Share (%)" : "Admissions", font: { size: 11, color: "#64748B" } }, gridcolor: "rgba(148, 163, 184, 0.1)" },
                }}
                config={{ responsive: true, displayModeBar: false }}
                className="h-full w-full"
              />
            </div>
          </div>
        )}

        {/* Admission Type */}
        {kpis && kpis.totalRecords > 0 && (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1117]">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-amber-500" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Chart 6: Admission Type vs Stay</h2>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Evaluating length-of-stay profile between Emergency, Trauma, and Urgent admissions.</p>
            </div>
            <div className="mt-4 h-[360px] w-full">
              <Plot
                data={(data?.admissionTypeAnalysis ?? []).map((adm: AdmissionTypeAnalysisItem) => ({
                  x: STAY_CATEGORIES,
                  y: STAY_CATEGORIES.map((cat) => adm.proportions?.[cat] ?? 0),
                  name: `${adm.admissionType} (${adm.total.toLocaleString()})`,
                  type: "bar",
                  marker: { color: ADMISSION_COLORS[adm.admissionType] ?? "#64748B" },
                  hovertemplate: `<b>${adm.admissionType} Admission</b><br>Stay: %{x} Days<br>Share: <b>%{y:.1f}%</b><extra></extra>`,
                }))}
                layout={{
                  ...basePlotLayout,
                  barmode: "group",
                  legend: { orientation: "h", y: -0.28, x: 0, font: { size: 11, color: "#94A3B8" } },
                  xaxis: { title: { text: "Stay Category (Days)", font: { size: 11, color: "#64748B" } }, tickangle: -25, gridcolor: "rgba(148, 163, 184, 0.1)" },
                  yaxis: { title: { text: "Percentage of Admission Type (%)", font: { size: 11, color: "#64748B" } }, gridcolor: "rgba(148, 163, 184, 0.1)" },
                }}
                config={{ responsive: true, displayModeBar: false }}
                className="h-full w-full"
              />
            </div>
          </div>
        )}
      </div>

      {/* Chart 3: Hospital-Wise Analysis */}
      {kpis && kpis.totalRecords > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1117]">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-blue-600" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Chart 3: Hospital-Wise Admission Volume & Stay Patterns</h2>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Historical admissions distribution across all 32 hospitals in the healthcare network.</p>
            </div>
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900">
              {(["top10", "all"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setSelectedHospitalTab(tab)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    selectedHospitalTab === tab ? "bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-400" : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
                  }`}
                >
                  {tab === "top10" ? "Top 10 High-Volume" : "All 32 Hospitals"}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 h-[400px] w-full">
            {(() => {
              const list = data?.hospitalAnalysis ?? [];
              const displayHospitals = selectedHospitalTab === "top10" ? list.slice(0, 10) : list;
              return (
                <Plot
                  data={[
                    {
                      x: displayHospitals.map((h: HospitalAnalysisItem) => `Hosp #${h.hospitalCode}`),
                      y: displayHospitals.map((h: HospitalAnalysisItem) => h.total),
                      customdata: displayHospitals.map((h: HospitalAnalysisItem) => h.percentage),
                      type: "bar",
                      marker: { color: "#3B82F6", line: { color: "#1D4ED8", width: 1 } },
                      text: displayHospitals.map((h: HospitalAnalysisItem) => (h.total >= 1000 ? `${(h.total / 1000).toFixed(1)}k` : `${h.total}`)),
                      textposition: "outside",
                      textfont: { size: 10, color: "#94A3B8" },
                      hovertemplate: "<b>%{x}</b><br>Admissions: <b>%{y:,}</b><br>Network Share: <b>%{customdata}%</b><extra></extra>",
                    },
                  ]}
                  layout={{
                    ...basePlotLayout,
                    xaxis: { title: { text: "Hospital Facility Identifier", font: { size: 12, color: "#64748B" } }, tickangle: selectedHospitalTab === "all" ? -45 : 0, gridcolor: "rgba(148, 163, 184, 0.1)" },
                    yaxis: { title: { text: "Total Patient Admissions", font: { size: 12, color: "#64748B" } }, gridcolor: "rgba(148, 163, 184, 0.1)" },
                  }}
                  config={{ responsive: true, displayModeBar: false }}
                  className="h-full w-full"
                />
              );
            })()}
          </div>
        </div>
      )}

      {/* Chart 5: Age Group Analysis */}
      {kpis && kpis.totalRecords > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1117]">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-indigo-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Chart 5: Age Group Cohort Stay Analysis</h2>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Length-of-stay profile across 10 chronological age brackets (0–10 to 91–100 years).</p>
          </div>
          <div className="mt-4 h-[420px] w-full">
            <Plot
              data={(data?.ageGroupAnalysis ?? []).map((grp: AgeGroupAnalysisItem, idx: number) => ({
                x: STAY_CATEGORIES,
                y: STAY_CATEGORIES.map((cat) => grp.proportions?.[cat] ?? 0),
                name: `${grp.ageGroup} yrs (${grp.total.toLocaleString()})`,
                type: "bar",
                marker: { color: `hsl(${210 + idx * 8}, 80%, 55%)` },
                hovertemplate: `<b>Age ${grp.ageGroup} yrs</b><br>Stay: %{x} Days<br>Cohort Share: <b>%{y:.1f}%</b><extra></extra>`,
              }))}
              layout={{
                ...basePlotLayout,
                barmode: "group",
                legend: { orientation: "h", y: -0.28, x: 0, font: { size: 10, color: "#94A3B8" } },
                xaxis: { title: { text: "Stay Duration Category (Days)", font: { size: 12, color: "#64748B" } }, tickangle: -20, gridcolor: "rgba(148, 163, 184, 0.1)" },
                yaxis: { title: { text: "Percentage of Age Cohort (%)", font: { size: 12, color: "#64748B" } }, gridcolor: "rgba(148, 163, 184, 0.1)" },
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="h-full w-full"
            />
          </div>
        </div>
      )}
    </div>
  );
}
