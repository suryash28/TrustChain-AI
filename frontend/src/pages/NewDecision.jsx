import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createDecision } from "../services/api";
import { FilePlus2, Loader2 } from "lucide-react";

export default function NewDecision() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customer_id: "",
    order_id: "",
    amount: "",
    reason: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const result = await createDecision({
        customer_id: form.customer_id.trim(),
        order_id: form.order_id.trim(),
        amount: Number(form.amount),
        reason: form.reason.trim(),
      });

      setSuccess(
        `Decision request created successfully. ID: ${result.decision_id}`
      );

      setForm({
        customer_id: "",
        order_id: "",
        amount: "",
        reason: "",
      });
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        Array.isArray(detail)
          ? detail.map((item) => item.msg).join(", ")
          : detail || "Could not create the decision request."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-sm text-cyan-400">REFUND MANAGEMENT</p>
        <h1 className="mt-1 text-3xl font-bold text-white">
          Create New Decision
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Submit a customer refund request for decision processing.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-slate-800 bg-[#111a2b] p-6"
      >
        <div className="flex items-center gap-3 border-b border-slate-800 pb-5">
          <FilePlus2 className="text-cyan-400" size={24} />
          <div>
            <h2 className="font-semibold text-white">Refund Request Details</h2>
            <p className="text-xs text-slate-500">
              Enter the order and customer information.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Customer ID
            </label>
            <input
              name="customer_id"
              value={form.customer_id}
              onChange={handleChange}
              required
              placeholder="e.g. CUST-1001"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Order ID
            </label>
            <input
              name="order_id"
              value={form.order_id}
              onChange={handleChange}
              required
              placeholder="e.g. ORD-5001"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm text-slate-300">
            Refund Amount (INR)
          </label>
          <input
            type="number"
            name="amount"
            value={form.amount}
            onChange={handleChange}
            required
            min="0.01"
            step="0.01"
            placeholder="Enter refund amount"
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-slate-300">
            Refund Reason
          </label>
          <textarea
            name="reason"
            value={form.reason}
            onChange={handleChange}
            required
            minLength={5}
            rows={5}
            placeholder="Explain why the customer is requesting a refund..."
            className="w-full resize-y rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
            {success}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Refund Request"
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate("/history")}
            className="rounded-lg border border-slate-700 px-5 py-3 text-slate-300 hover:bg-slate-800"
          >
            View History
          </button>
        </div>
      </form>
    </div>
  );
}