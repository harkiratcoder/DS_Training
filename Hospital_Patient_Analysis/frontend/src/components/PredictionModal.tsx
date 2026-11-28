import { useState } from "react";
import { CheckCircle2, Loader2, Sparkles, X, Clock } from "lucide-react";
import { predictStay, type PredictPayload } from "../utils/api";

interface PredictionModalProps {
  onClose: () => void;
}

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

const SELECT_FIELDS: Array<{
  name: keyof PredictPayload;
  label: string;
  options: { value: string; label: string }[];
}> = [
  {
    name: "hospitalCode",
    label: "Hospital Code",
    options: Array.from({ length: 32 }, (_, i) => ({ value: String(i + 1), label: `Hospital #${i + 1}` })),
  },
  {
    name: "department",
    label: "Department",
    options: ["TB & Chest disease", "anesthesia", "gynecology", "radiotherapy", "surgery"].map((d) => ({
      value: d,
      label: d,
    })),
  },
  {
    name: "wardType",
    label: "Ward Type",
    options: ["P", "Q", "R", "S", "T", "U"].map((w) => ({ value: w, label: `Ward ${w}` })),
  },
  {
    name: "bedGrade",
    label: "Bed Grade",
    options: [
      { value: "1", label: "Grade 1 (Standard)" },
      { value: "2", label: "Grade 2 (Semi-Private)" },
      { value: "3", label: "Grade 3 (Private)" },
      { value: "4", label: "Grade 4 (Deluxe / ICU)" },
    ],
  },
  {
    name: "admissionType",
    label: "Admission Type",
    options: ["Emergency", "Trauma", "Urgent"].map((t) => ({ value: t, label: t })),
  },
  {
    name: "severity",
    label: "Severity of Illness",
    options: ["Minor", "Moderate", "Extreme"].map((s) => ({ value: s, label: s })),
  },
  {
    name: "ageGroup",
    label: "Age Group",
    options: ["0-10", "11-20", "21-30", "31-40", "41-50", "51-60", "61-70", "71-80", "81-90", "91-100"].map((a) => ({
      value: a,
      label: `${a} years`,
    })),
  },
];

const NUMBER_FIELDS: Array<{
  name: keyof PredictPayload;
  label: string;
  placeholder: string;
  min: number;
  max: number;
}> = [
  { name: "availableRooms", label: "Available Extra Rooms", placeholder: "e.g. 3", min: 0, max: 100 },
  { name: "visitors", label: "Visitors with Patient", placeholder: "e.g. 2", min: 0, max: 35 },
  { name: "cityCodePatient", label: "Patient City Code", placeholder: "1–50", min: 1, max: 50 },
  { name: "admissionDeposit", label: "Admission Deposit (₹)", placeholder: "e.g. 4500", min: 0, max: 100000 },
];

export default function PredictionModal({ onClose }: PredictionModalProps) {
  const [formData, setFormData] = useState<PredictPayload>(initialForm);
  const [loading, setLoading] = useState(false);
  const [predictedStay, setPredictedStay] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  };

  const handlePredict = async () => {
    const hasEmpty = Object.values(formData).some((v) => !v || String(v).trim() === "");
    if (hasEmpty) {
      setError("Please complete all patient admission details.");
      return;
    }
    try {
      setLoading(true);
      setError("");
      const result = await predictStay(formData);
      setPredictedStay(result.predictedStay ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to connect to prediction server.");
    } finally {
      setLoading(false);
    }
  };

  // Result Flash Card
  if (predictedStay !== null) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md">
        <div className="w-full max-w-[480px] rounded-[26px] border border-slate-200 bg-white p-9 text-center shadow-2xl dark:border-[#303844] dark:bg-[#151a21]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/10 to-violet-500/10 text-blue-600 dark:text-blue-400">
            <CheckCircle2 size={32} />
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Predicted Patient Stay
          </p>
          <h2 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {predictedStay}
          </h2>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => {
                setPredictedStay(null);
                setFormData(initialForm);
                setError("");
              }}
              className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:from-blue-700 hover:to-violet-700"
            >
              Predict Another Patient
            </button>
            <button
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  const inputClass =
    "h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white dark:border-[#303844] dark:bg-[#0f141a] dark:text-slate-100 dark:focus:border-blue-400";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/75 p-5 backdrop-blur-md">
      <div className="my-auto w-full max-w-[920px] overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-2xl dark:border-[#303844] dark:bg-[#151a21]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#111c35] px-8 py-5 dark:border-[#29313b] dark:bg-[#111827]">
          <div className="flex items-center gap-3">
            <Sparkles size={24} className="text-blue-400" />
            <div>
              <h2 className="text-lg font-bold text-white">Patient Stay Predictor</h2>
              <p className="text-xs text-slate-400">Enter patient admission details</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <div className="max-h-[68vh] overflow-y-auto px-8 py-6">
          {error && (
            <div className="mb-5 rounded-xl border border-red-500/20 bg-red-50 p-3 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SELECT_FIELDS.map((f) => (
              <div key={f.name}>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {f.label} <span className="text-red-500">*</span>
                </label>
                <select name={f.name} value={formData[f.name]} onChange={handleChange} className={inputClass}>
                  <option value="">Select {f.label.toLowerCase()}</option>
                  {f.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            ))}

            {NUMBER_FIELDS.map((f) => (
              <div key={f.name}>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {f.label} <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name={f.name}
                  value={formData[f.name]}
                  onChange={handleChange}
                  placeholder={f.placeholder}
                  min={f.min}
                  max={f.max}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Actions Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-8 py-4 dark:border-[#29313b] dark:bg-[#0f141a]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handlePredict}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-500/20 transition hover:from-blue-700 hover:to-violet-700 disabled:opacity-50"
          >
            {loading ? <Loader2 size={15} className="animate-spin" /> : <Clock size={15} />}
            {loading ? "Predicting..." : "Predict Length of Stay"}
          </button>
        </div>
      </div>
    </div>
  );
}
