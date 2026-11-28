import {
  AlertCircle,
  Building2,
  Clock,
  HeartPulse,
  Loader2,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { useState } from "react";
import {
  type PredictPayload,
  type PredictResponse,
  predictStay,
} from "../utils/api";

const initialForm: PredictPayload = {
  hospitalCode: "",
  department: "",
  wardType: "",
  admissionType: "",
  severity: "",
  ageGroup: "",
  bedGrade: "",
  availableRooms: "",
  visitors: "",
  cityCodePatient: "",
  admissionDeposit: "",
};

interface FieldConfig {
  key: keyof PredictPayload;
  label: string;
  type: "select" | "number";
  placeholder?: string;
  min?: number;
  max?: number;
  step?: string;
  options?: { value: string; label: string }[];
}

const SECTION_FIELDS: {
  title: string;
  icon: typeof Building2;
  colorClass: string;
  gridClass: string;
  fields: FieldConfig[];
}[] = [
  {
    title: "Facility & Inpatient Accommodation",
    icon: Building2,
    colorClass: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    gridClass: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
    fields: [
      {
        key: "hospitalCode",
        label: "Hospital Code",
        type: "select",
        options: Array.from({ length: 32 }, (_, i) => ({ value: String(i + 1), label: `Hospital #${i + 1}` })),
      },
      {
        key: "department",
        label: "Department",
        type: "select",
        options: ["TB & Chest disease", "anesthesia", "gynecology", "radiotherapy", "surgery"].map((d) => ({
          value: d,
          label: d,
        })),
      },
      {
        key: "wardType",
        label: "Ward Type",
        type: "select",
        options: ["P", "Q", "R", "S", "T", "U"].map((w) => ({ value: w, label: `Ward ${w}` })),
      },
      {
        key: "bedGrade",
        label: "Bed Grade",
        type: "select",
        options: [
          { value: "1", label: "Grade 1 (Standard)" },
          { value: "2", label: "Grade 2 (Semi-Private)" },
          { value: "3", label: "Grade 3 (Private)" },
          { value: "4", label: "Grade 4 (Deluxe / ICU)" },
        ],
      },
    ],
  },
  {
    title: "Admission Classification & Clinical Severity",
    icon: HeartPulse,
    colorClass: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
    gridClass: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    fields: [
      {
        key: "admissionType",
        label: "Type of Admission",
        type: "select",
        options: ["Emergency", "Trauma", "Urgent"].map((t) => ({ value: t, label: t })),
      },
      {
        key: "severity",
        label: "Severity of Illness",
        type: "select",
        options: ["Extreme", "Minor", "Moderate"].map((s) => ({ value: s, label: s })),
      },
      {
        key: "availableRooms",
        label: "Available Extra Rooms in Hospital",
        type: "number",
        placeholder: "e.g. 3",
        min: 0,
        max: 100,
      },
    ],
  },
  {
    title: "Patient Demographics & Administrative Data",
    icon: UserRound,
    colorClass: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    gridClass: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
    fields: [
      {
        key: "ageGroup",
        label: "Patient Age Group",
        type: "select",
        options: ["0-10", "11-20", "21-30", "31-40", "41-50", "51-60", "61-70", "71-80", "81-90", "91-100"].map((a) => ({
          value: a,
          label: `${a} years`,
        })),
      },
      {
        key: "visitors",
        label: "Visitors with Patient",
        type: "number",
        placeholder: "e.g. 2",
        min: 0,
        max: 35,
      },
      {
        key: "cityCodePatient",
        label: "City Code of Patient",
        type: "number",
        placeholder: "e.g. 8",
        min: 1,
        max: 50,
      },
      {
        key: "admissionDeposit",
        label: "Admission Deposit Amount (₹)",
        type: "number",
        placeholder: "e.g. 4500",
        min: 0,
        max: 100000,
        step: "50",
      },
    ],
  },
];

export default function Prediction() {
  const [form, setForm] = useState<PredictPayload>(initialForm);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [predictionResponse, setPredictionResponse] = useState<PredictResponse | null>(null);
  const [showResultModal, setShowResultModal] = useState<boolean>(false);
  const [serverError, setServerError] = useState<string>("");

  const handleChange = (field: keyof PredictPayload, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!form.hospitalCode) errs.hospitalCode = "Select hospital code";
    if (!form.department) errs.department = "Select department";
    if (!form.wardType) errs.wardType = "Select ward type";
    if (!form.bedGrade) errs.bedGrade = "Select bed grade";
    if (!form.ageGroup) errs.ageGroup = "Select patient age group";
    if (!form.admissionType) errs.admissionType = "Select admission type";
    if (!form.severity) errs.severity = "Select illness severity";

    const c = Number(form.cityCodePatient);
    if (!form.cityCodePatient) errs.cityCodePatient = "Enter patient city code";
    else if (isNaN(c) || c < 1 || c > 50) errs.cityCodePatient = "Must be between 1 and 50";

    const v = Number(form.visitors);
    if (!form.visitors) errs.visitors = "Enter visitor count";
    else if (isNaN(v) || v < 0 || v > 35) errs.visitors = "Must be between 0 and 35";

    const r = Number(form.availableRooms);
    if (!form.availableRooms) errs.availableRooms = "Enter available rooms";
    else if (isNaN(r) || r < 0 || r > 100) errs.availableRooms = "Must be between 0 and 100";

    const d = Number(form.admissionDeposit);
    if (!form.admissionDeposit) errs.admissionDeposit = "Enter deposit amount";
    else if (isNaN(d) || d < 0 || d > 100000) errs.admissionDeposit = "Enter realistic deposit (₹0–100,000)";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      setServerError("Please resolve highlighted validation errors before submitting.");
      return;
    }
    try {
      setLoading(true);
      setServerError("");
      const result = await predictStay(form);
      if (result.success && result.predictedStay) {
        setPredictionResponse(result);
        setShowResultModal(true);
      } else {
        setServerError(result.error ?? "Failed to generate prediction.");
      }
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Prediction service unreachable.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm(initialForm);
    setErrors({});
    setPredictionResponse(null);
    setShowResultModal(false);
    setServerError("");
  };

  const getInputClass = (hasError?: string) => `
    h-[48px] w-full rounded-xl border px-3.5 text-sm outline-none transition
    ${
      hasError
        ? "border-red-400 bg-red-50/40 text-red-900 focus:border-red-500 focus:ring-2 focus:ring-red-500/10 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200"
        : "border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-[#303844] dark:bg-[#0f141a] dark:text-slate-100 dark:placeholder:text-slate-500"
    }
  `;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Predict Patient Length of Stay</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Submit verified clinical and admission attributes to generate an ML-estimated stay duration bracket.
        </p>
      </div>

      {serverError && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/80 p-4 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-500" />
          <div className="flex-1">
            <p className="font-semibold">Prediction Request Error</p>
            <p className="mt-0.5 text-xs text-red-700 dark:text-red-300">{serverError}</p>
          </div>
          <button onClick={() => setServerError("")} className="text-xs font-bold text-red-600 hover:underline dark:text-red-400">
            Dismiss
          </button>
        </div>
      )}

      {/* Primary Admission Form */}
      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-[#131920] md:p-9">
        <div className="space-y-8">
          {SECTION_FIELDS.map((sec) => {
            const Icon = sec.icon;
            return (
              <div key={sec.title}>
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${sec.colorClass}`}>
                    <Icon size={16} />
                  </span>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    {sec.title}
                  </h2>
                </div>
                <div className={`mt-5 grid gap-5 ${sec.gridClass}`}>
                  {sec.fields.map((f) => (
                    <div key={f.key}>
                      <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {f.label} <span className="text-red-500">*</span>
                      </label>
                      {f.type === "select" ? (
                        <select
                          value={form[f.key]}
                          onChange={(e) => handleChange(f.key, e.target.value)}
                          className={getInputClass(errors[f.key])}
                        >
                          <option value="">Select {f.label.toLowerCase()}</option>
                          {f.options?.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="number"
                          min={f.min}
                          max={f.max}
                          step={f.step}
                          placeholder={f.placeholder}
                          value={form[f.key]}
                          onChange={(e) => handleChange(f.key, e.target.value)}
                          className={getInputClass(errors[f.key])}
                        />
                      )}
                      {errors[f.key] && <p className="mt-1 text-xs text-red-500">{errors[f.key]}</p>}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="mt-9 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-7 dark:border-slate-800 sm:flex-row">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            All 11 attributes required · Evaluates with trained XGBoost classifier
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="rounded-xl border border-slate-200 px-5 py-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Clear Form
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="flex min-w-[200px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:from-blue-700 hover:to-violet-700 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Generating Inference...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Predict Patient Stay
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Result Modal Card */}
      {showResultModal && predictionResponse?.predictedStay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-8 text-center shadow-2xl dark:border-slate-800 dark:bg-[#131920] sm:p-10">
            <button
              onClick={() => setShowResultModal(false)}
              className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label="Close prediction result"
            >
              <X size={20} />
            </button>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/10 to-violet-500/10 text-blue-600 dark:text-blue-400">
              <Clock size={32} />
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Predicted Patient Stay
            </p>
            <h2 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              {predictionResponse.predictedStay}
            </h2>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => {
                  setShowResultModal(false);
                  handleReset();
                }}
                className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:from-blue-700 hover:to-violet-700"
              >
                Predict Another Patient
              </button>
              <button
                onClick={() => setShowResultModal(false)}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clinical Disclaimer */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-500/20 dark:bg-blue-500/10">
        <p className="text-xs leading-relaxed text-blue-800 dark:text-blue-200">
          <strong>Mandatory Clinical Notice:</strong> This result is an experimental model estimate, not a medical recommendation or a clinically validated prediction. StayWise is designed solely for hospital capacity planning, bed utilisation estimation, and operational workflow management.
        </p>
      </div>
    </div>
  );
}
