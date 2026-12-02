
import { useEffect, useState } from "react";
import {
  getAuditDecisions,
  submitFeedback,
  getFeedback,
} from "../services/api";
import {
  MessageSquare,
  Send,
  RefreshCw,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

export default function Feedback() {
  const [decisions, setDecisions] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [records, setRecords] = useState([]);

  const [form, setForm] = useState({
    actual_outcome: "APPROVED",
    is_ai_correct: "false",
    reason: "",
    reviewer: "",
  });

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadDecisions = async () => {
    try {
      setLoading(true);
      const data = await getAuditDecisions();
      setDecisions(data);

      if (data.length > 0 && !selectedId) {
        setSelectedId(data[0].decision_id);
      }
    } catch {
      setError("Unable to load decisions.");
    } finally {
      setLoading(false);
    }
  };

  const loadFeedback = async (id) => {
    if (!id) {
      setRecords([]);
      return;
    }

    try {
      setError("");
      const data = await getFeedback(id);
      setRecords(data.feedback || []);
    } catch {
      setError("Unable to load feedback records.");
      setRecords([]);
    }
  };

  useEffect(() => {
    loadDecisions();
  }, []);

  useEffect(() => {
    loadFeedback(selectedId);
  }, [selectedId]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!selectedId) {
      setError("Please select a decision.");
      return;
    }

    try {
      setSubmitting(true);

      const result = await submitFeedback({
        decision_id: selectedId,
        actual_outcome: form.actual_outcome,
        is_ai_correct: form.is_ai_correct === "true",
        reason: form.reason,
        reviewer: form.reviewer || null,
      });

      setMessage(result.message);

      setForm({
        actual_outcome: "APPROVED",
        is_ai_correct: "false",
        reason: "",
        reviewer: "",
      });

      await loadFeedback(selectedId);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to submit feedback."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const panelClass =
    "rounded-xl border border-violet-500/20 bg-[#172235]";

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-[#101827] p-3.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-500/15";

  return (
    <div className="w-full min-w-0 space-y-7 text-slate-200">

      {/* Page Header */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-violet-400">
          HUMAN REVIEW & VALIDATION
        </p>

        <h1 className="mt-1 text-3xl font-bold text-white">
          Human Feedback
        </h1>

        <p className="mt-2 text-base text-slate-400">
          Review AI decisions and record verified outcomes.
        </p>
      </div>

      {/* Success Message */}
      {message && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          <CheckCircle size={18} />
          {message}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Decision Selector */}
      <section className={`${panelClass} p-5`}>
        <label className="mb-3 block text-sm font-medium text-slate-300">
          Select Decision
        </label>

        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className={inputClass}
        >
          <option value="">Select a decision</option>

          {decisions.map((item) => (
            <option key={item.decision_id} value={item.decision_id}>
              {item.order_id} — {item.status}
            </option>
          ))}
        </select>

        {loading && (
          <p className="mt-2 text-xs text-slate-500">
            Loading decisions...
          </p>
        )}
      </section>

      {/* Feedback Form and History */}
      <div className="grid min-w-0 gap-6 lg:grid-cols-2">

        {/* Submit Feedback */}
        <form
          onSubmit={handleSubmit}
          className={`${panelClass} min-w-0 space-y-5 p-5 sm:p-6`}
        >
          <div className="flex items-center gap-3 border-b border-slate-700/70 pb-4">
            <div className="rounded-lg bg-violet-500/10 p-2.5">
              <MessageSquare className="text-violet-400" size={21} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white">
                Submit Reviewer Feedback
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Record the verified decision outcome
              </p>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Actual Outcome
            </label>

            <select
              name="actual_outcome"
              value={form.actual_outcome}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="APPROVED">APPROVED</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Was the AI decision correct?
            </label>

            <select
              name="is_ai_correct"
              value={form.is_ai_correct}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="true">Yes, correct</option>
              <option value="false">No, incorrect</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Reviewer Name
            </label>

            <input
              name="reviewer"
              value={form.reviewer}
              onChange={handleChange}
              placeholder="Enter reviewer name"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Feedback Reason
            </label>

            <textarea
              name="reason"
              value={form.reason}
              onChange={handleChange}
              required
              minLength={5}
              rows={4}
              placeholder="Explain why the AI decision was correct or incorrect..."
              className={`${inputClass} resize-y`}
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !selectedId}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-violet-400/30 bg-violet-500/15 p-3.5 text-sm font-semibold text-violet-200 transition hover:bg-violet-500/25 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={17} />
            {submitting ? "Submitting..." : "Submit Feedback"}
          </button>
        </form>

        {/* Previous Feedback */}
        <section className={`${panelClass} min-w-0 p-5 sm:p-6`}>

          <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-700/70 pb-4">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Previous Feedback
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Previously recorded reviewer feedback
              </p>
            </div>

            <button
              onClick={() => loadFeedback(selectedId)}
              disabled={!selectedId}
              className="rounded-lg border border-violet-500/25 bg-violet-500/10 p-2.5 text-violet-300 transition hover:bg-violet-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              title="Refresh feedback"
            >
              <RefreshCw size={17} />
            </button>
          </div>

          <div className="mb-4 rounded-lg border border-slate-700/70 bg-[#101827] p-3">
            <p className="text-sm text-slate-400">
              Total feedback records
            </p>

            <p className="mt-1 text-2xl font-bold text-violet-300">
              {records.length}
            </p>
          </div>

          <div className="max-h-[550px] space-y-4 overflow-y-auto pr-1">

            {records.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-700 p-6 text-center">
                <MessageSquare
                  size={25}
                  className="mx-auto mb-3 text-slate-500"
                />

                <p className="text-sm text-slate-400">
                  No feedback submitted for this decision yet.
                </p>
              </div>
            ) : (
              records.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-700/80 bg-[#101827] p-4 transition hover:border-violet-500/30"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                        item.actual_outcome === "APPROVED"
                          ? "bg-violet-500/15 text-violet-300"
                          : "bg-slate-700/60 text-slate-300"
                      }`}
                    >
                      {item.actual_outcome}
                    </span>

                    <span className="text-xs text-slate-500">
                      {item.created_at
                        ? new Date(item.created_at).toLocaleString()
                        : "N/A"}
                    </span>
                  </div>

                  <p className="mt-4 break-words text-sm leading-6 text-slate-300">
                    {item.reason}
                  </p>

                  <div className="mt-4 flex flex-wrap justify-between gap-3 border-t border-slate-700/70 pt-3 text-xs text-slate-400">
                    <span>
                      AI Correct:{" "}
                      <span className="font-medium text-slate-200">
                        {item.is_ai_correct ? "Yes" : "No"}
                      </span>
                    </span>

                    <span>
                      Reviewer:{" "}
                      <span className="font-medium text-slate-200">
                        {item.reviewer || "Not specified"}
                      </span>
                    </span>
                  </div>
                </div>
              ))
            )}

          </div>
        </section>
      </div>
    </div>
  );
}
