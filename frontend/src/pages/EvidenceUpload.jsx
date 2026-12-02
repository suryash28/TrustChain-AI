
import { useEffect, useState } from "react";
import {
  Upload,
  FileImage,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  FileText,
  LoaderCircle,
} from "lucide-react";

import {
  getDecisions,
  getDecisionEvidence,
  uploadDecisionEvidence,
  reEvaluateDecision,
} from "../services/api";

const EVIDENCE_ROLES = [
  { value: "product_photo", label: "Product Photo" },
  { value: "packaging_photo", label: "Packaging Photo" },
  { value: "customer_claim", label: "Customer Claim" },
  { value: "order_record", label: "Order Record" },
  { value: "delivery_record", label: "Delivery Record" },
  { value: "other", label: "Other Evidence" },
];

export default function EvidenceUpload() {
  const [decisions, setDecisions] = useState([]);
  const [decisionId, setDecisionId] = useState("");
  const [evidence, setEvidence] = useState([]);

  const [productFile, setProductFile] = useState(null);
  const [packagingFile, setPackagingFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [reevaluating, setReevaluating] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [decisionResult, setDecisionResult] = useState(null);

  useEffect(() => {
    loadDecisions();
  }, []);

  useEffect(() => {
    if (decisionId) {
      loadEvidence(decisionId);
    } else {
      setEvidence([]);
    }
  }, [decisionId]);

  const loadDecisions = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDecisions();
      const list = Array.isArray(data) ? data : data.decisions || [];

      setDecisions(list);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Could not load refund decisions."
      );
    } finally {
      setLoading(false);
    }
  };

  const loadEvidence = async (id) => {
    try {
      const data = await getDecisionEvidence(id);
      setEvidence(data.evidence || []);
    } catch (err) {
      setEvidence([]);
      setError(
        err.response?.data?.detail || "Could not load evidence records."
      );
    }
  };

  const handleUpload = async (file, role) => {
    if (!decisionId) {
      setError("Please select a refund decision first.");
      return false;
    }

    if (!file) {
      setError(`Please select a file for ${role.replace("_", " ")}.`);
      return false;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const result = await uploadDecisionEvidence(
        decisionId,
        file,
        role,
        `Customer submitted ${role.replaceAll("_", " ")}`
      );

      setMessage(`${role.replaceAll("_", " ")} uploaded successfully.`);
      await loadEvidence(decisionId);

      return result;
    } catch (err) {
      setError(
        err.response?.data?.detail || "Evidence upload failed."
      );
      return false;
    } finally {
      setUploading(false);
    }
  };

  const handleUploadBoth = async () => {
    if (!decisionId) {
      setError("Please select a refund decision.");
      return;
    }

    if (!productFile || !packagingFile) {
      setError("Please select both product and packaging photos.");
      return;
    }

    setError("");
    setMessage("");

    const productResult = await handleUpload(
      productFile,
      "product_photo"
    );

    if (!productResult) return;

    const packagingResult = await handleUpload(
      packagingFile,
      "packaging_photo"
    );

    if (packagingResult) {
      setMessage("Both evidence files uploaded successfully.");
      setProductFile(null);
      setPackagingFile(null);
    }
  };

  const handleReEvaluate = async () => {
    if (!decisionId) {
      setError("Please select a decision first.");
      return;
    }

    try {
      setReevaluating(true);
      setError("");
      setMessage("");

      const result = await reEvaluateDecision(decisionId);

      setDecisionResult(result);
      setMessage("Decision re-evaluated successfully.");

      await loadEvidence(decisionId);
      await loadDecisions();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Decision re-evaluation failed."
      );
    } finally {
      setReevaluating(false);
    }
  };

  const getRoleLabel = (sourceType) => {
    const role = sourceType?.replace("customer_upload:", "");
    return EVIDENCE_ROLES.find((item) => item.value === role)?.label || role;
  };

  const selectedDecision = decisions.find(
    (item) => item.decision_id === decisionId
  );

  const panelClass =
    "rounded-xl border border-violet-500/20 bg-[#172235] p-6";

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-[#101827] p-3.5 text-base text-white outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/15";

  return (
    <div className="w-full min-w-0 space-y-7 text-slate-200">

      {/* Page Header */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-violet-400">
          Evidence Management
        </p>

        <h1 className="mt-1 text-3xl font-bold text-white">
          Upload Customer Evidence
        </h1>

        <p className="mt-2 text-base text-slate-400">
          Submit supporting documents and re-evaluate refund decisions.
        </p>
      </div>

      {/* Success Message */}
      {message && (
        <div className="flex items-center gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          <CheckCircle size={19} className="shrink-0" />
          {message}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={19} className="shrink-0" />
          {error}
        </div>
      )}

      {/* Select Decision */}
      <section className={panelClass}>
        <h2 className="mb-4 text-lg font-semibold text-white">
          Select Refund Decision
        </h2>

        {loading ? (
          <p className="text-sm text-slate-400">
            Loading decisions...
          </p>
        ) : (
          <select
            value={decisionId}
            onChange={(e) => {
              setDecisionId(e.target.value);
              setDecisionResult(null);
              setMessage("");
              setError("");
            }}
            className={inputClass}
          >
            <option value="">Select a decision</option>

            {decisions.map((item) => (
              <option key={item.decision_id} value={item.decision_id}>
                {item.order_id} — {item.status} — {item.decision_id}
              </option>
            ))}
          </select>
        )}

        {selectedDecision && (
          <div className="mt-5 grid gap-4 rounded-lg border border-violet-500/20 bg-[#101827] p-5 sm:grid-cols-2">

            <div>
              <p className="text-sm text-slate-400">Order ID</p>
              <p className="mt-1 text-base font-semibold text-white">
                {selectedDecision.order_id}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Current Status</p>
              <p className="mt-1 text-base font-semibold text-violet-300">
                {selectedDecision.status}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Decision ID</p>
              <p className="mt-1 break-all text-sm text-slate-300">
                {selectedDecision.decision_id}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Confidence Score</p>
              <p className="mt-1 text-base font-semibold text-violet-300">
                {selectedDecision.confidence}%
              </p>
            </div>

          </div>
        )}
      </section>

      {/* Supporting Evidence */}
      <section className={panelClass}>
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg border border-violet-500/20 bg-violet-500/10 p-2.5">
            <Upload className="text-violet-400" size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Supporting Evidence
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              JPG, JPEG, PNG and PDF. Maximum size: 10 MB per file.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">

          {/* Product Photo */}
          <div className="rounded-lg border border-slate-700 bg-[#101827] p-5">
            <div className="mb-4 flex items-center gap-2">
              <FileImage size={19} className="text-violet-400" />

              <label className="text-base font-semibold text-white">
                Product Photo
              </label>
            </div>

            <input
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={(e) => setProductFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-slate-400 file:mr-3 file:rounded-md file:border-0 file:bg-violet-500/10 file:px-3 file:py-2.5 file:text-violet-300 file:transition hover:file:bg-violet-500/20"
            />

            {productFile && (
              <p className="mt-3 break-all text-sm text-emerald-300">
                {productFile.name}
              </p>
            )}
          </div>

          {/* Packaging Photo */}
          <div className="rounded-lg border border-slate-700 bg-[#101827] p-5">
            <div className="mb-4 flex items-center gap-2">
              <FileImage size={19} className="text-violet-400" />

              <label className="text-base font-semibold text-white">
                Packaging Photo
              </label>
            </div>

            <input
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={(e) =>
                setPackagingFile(e.target.files?.[0] || null)
              }
              className="w-full text-sm text-slate-400 file:mr-3 file:rounded-md file:border-0 file:bg-violet-500/10 file:px-3 file:py-2.5 file:text-violet-300 file:transition hover:file:bg-violet-500/20"
            />

            {packagingFile && (
              <p className="mt-3 break-all text-sm text-emerald-300">
                {packagingFile.name}
              </p>
            )}
          </div>

        </div>

        <button
          onClick={handleUploadBoth}
          disabled={!decisionId || uploading}
          className="mt-6 flex items-center gap-2 rounded-lg border border-violet-400/30 bg-violet-600 px-5 py-3 text-base font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {uploading ? (
            <LoaderCircle className="animate-spin" size={19} />
          ) : (
            <Upload size={19} />
          )}

          {uploading ? "Uploading..." : "Upload Both Photos"}
        </button>
      </section>

      {/* Uploaded Evidence */}
      <section className={panelClass}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Uploaded Evidence
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Evidence records associated with the selected decision
            </p>
          </div>

          <button
            onClick={() => decisionId && loadEvidence(decisionId)}
            disabled={!decisionId}
            className="flex items-center gap-2 rounded-lg border border-violet-500/30 px-3 py-2 text-sm font-medium text-violet-300 transition hover:bg-violet-500/10 disabled:opacity-40"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {!decisionId ? (
          <p className="rounded-lg bg-[#101827] p-4 text-sm text-slate-400">
            Select a decision to view its evidence.
          </p>
        ) : evidence.length === 0 ? (
          <p className="rounded-lg bg-[#101827] p-4 text-sm text-slate-400">
            No evidence uploaded for this decision yet.
          </p>
        ) : (
          <div className="space-y-3">
            {evidence.map((item) => (
              <div
                key={item.evidence_id}
                className="flex items-start gap-3 rounded-lg border border-slate-700 bg-[#101827] p-4 transition hover:border-violet-500/30"
              >
                <div className="rounded-lg bg-violet-500/10 p-2">
                  <FileImage className="text-violet-400" size={20} />
                </div>

                <div className="min-w-0">
                  <p className="text-base font-semibold text-white">
                    {getRoleLabel(item.source_type)}
                  </p>

                  <p className="mt-1 break-all text-sm text-slate-400">
                    {item.claim}
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Reliability: {item.reliability}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Re-evaluate Decision */}
      <section className="rounded-xl border border-violet-500/30 bg-[#172235] p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-lg border border-violet-500/20 bg-violet-500/10 p-2.5">
            <FileText className="text-violet-400" size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Re-evaluate Decision
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Run the AI workflow again using the uploaded evidence.
            </p>
          </div>
        </div>

        <button
          onClick={handleReEvaluate}
          disabled={!decisionId || reevaluating}
          className="mt-6 flex items-center gap-2 rounded-lg border border-violet-400/40 bg-violet-500/10 px-5 py-3 text-base font-semibold text-violet-300 transition hover:bg-violet-500/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {reevaluating ? (
            <LoaderCircle className="animate-spin" size={19} />
          ) : (
            <RefreshCw size={19} />
          )}

          {reevaluating ? "Re-evaluating..." : "Re-evaluate Decision"}
        </button>

        {decisionResult && (
          <div className="mt-5 rounded-lg border border-violet-500/20 bg-[#101827] p-5">
            <p className="text-base font-semibold text-white">
              Updated Decision Result
            </p>

            <p className="mt-3 text-sm text-violet-300">
              Status:{" "}
              {decisionResult.status ||
                decisionResult.decision?.status ||
                "Check Decision History"}
            </p>

            {decisionResult.confidence !== undefined && (
              <p className="mt-2 text-sm text-slate-300">
                Confidence: {decisionResult.confidence}%
              </p>
            )}

            {decisionResult.missing_information && (
              <p className="mt-2 text-sm text-slate-300">
                Missing information:{" "}
                {decisionResult.missing_information.length}
              </p>
            )}
          </div>
        )}
      </section>

    </div>
  );
}
