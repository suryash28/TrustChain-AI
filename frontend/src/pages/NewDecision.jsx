
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createDecision } from "../services/api";
import { FilePlus2, Loader2, CalendarDays } from "lucide-react";

const INITIAL_FORM = {
  customer_id: "",
  order_id: "",
  amount: "",
  reason: "",
  delivery_date: "",
  refund_request_date: "",
};

export default function NewDecision() {
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [createdDecisionId, setCreatedDecisionId] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setCreatedDecisionId("");

    if (
      form.delivery_date &&
      form.refund_request_date &&
      form.refund_request_date < form.delivery_date
    ) {
      setError(
        "Refund request date cannot be earlier than the delivery date."
      );
      return;
    }

    try {
      setLoading(true);

      const result = await createDecision({
        customer_id: form.customer_id.trim(),
        order_id: form.order_id.trim(),
        amount: Number(form.amount),
        reason: form.reason.trim(),
        delivery_date: form.delivery_date || null,
        refund_request_date: form.refund_request_date || null,
      });

      setSuccess(
        `Decision request created successfully. ID: ${result.decision_id}`
      );

      setCreatedDecisionId(result.decision_id);
      setForm({ ...INITIAL_FORM });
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

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-[#101827] px-4 py-3.5 text-base text-white placeholder:text-slate-500 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/15";

  return (
    <div className="w-full min-w-0 space-y-7">

      {/* Page Header */}
      <div>
        <p className="text-sm font-semibold tracking-wider text-violet-400">
          REFUND MANAGEMENT
        </p>

        <h1 className="mt-1 text-3xl font-bold text-white">
          Create New Decision
        </h1>

        <p className="mt-2 text-base text-slate-400">
          Submit a customer refund request for AI-powered decision processing.
        </p>
      </div>

      {/* Main Form */}
      <form
        onSubmit={handleSubmit}
        className="w-full space-y-6 rounded-xl border border-violet-500/20 bg-[#172235] p-6 md:p-7"
      >

        {/* Form Heading */}
        <div className="flex items-center gap-3 border-b border-slate-700/70 pb-5">
          <div className="rounded-lg border border-violet-500/20 bg-violet-500/10 p-2.5">
            <FilePlus2 className="text-violet-400" size={23} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Refund Request Details
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Enter the customer, order and refund information.
            </p>
          </div>
        </div>

        {/* Customer and Order */}
        <div className="grid gap-5 sm:grid-cols-2">

          <div>
            <label className="mb-2 block text-base font-medium text-slate-300">
              Customer ID
            </label>

            <input
              name="customer_id"
              value={form.customer_id}
              onChange={handleChange}
              required
              placeholder="e.g. CUST-1001"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-base font-medium text-slate-300">
              Order ID
            </label>

            <input
              name="order_id"
              value={form.order_id}
              onChange={handleChange}
              required
              placeholder="e.g. ORD-5001"
              className={inputClass}
            />
          </div>

        </div>

        {/* Refund Amount */}
        <div>
          <label className="mb-2 block text-base font-medium text-slate-300">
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
            className={inputClass}
          />
        </div>

        {/* Refund Reason */}
        <div>
          <label className="mb-2 block text-base font-medium text-slate-300">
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
            className={`${inputClass} resize-y`}
          />
        </div>

        {/* Eligibility Dates */}
        <div className="border-t border-slate-700/70 pt-6">

          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg border border-violet-500/20 bg-violet-500/10 p-2.5">
              <CalendarDays className="text-violet-400" size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white">
                Refund Eligibility Dates
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Used to evaluate the 7-calendar-day refund policy.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-base font-medium text-slate-300">
                Product Delivery Date
              </label>

              <input
                type="date"
                name="delivery_date"
                value={form.delivery_date}
                onChange={handleChange}
                max={form.refund_request_date || undefined}
                className={inputClass}
              />

              <p className="mt-2 text-sm text-slate-400">
                Date when the customer received the product.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-base font-medium text-slate-300">
                Refund Request Date
              </label>

              <input
                type="date"
                name="refund_request_date"
                value={form.refund_request_date}
                onChange={handleChange}
                min={form.delivery_date || undefined}
                className={inputClass}
              />

              <p className="mt-2 text-sm text-slate-400">
                Date when the customer submitted the refund request.
              </p>
            </div>

          </div>

          <div className="mt-4 rounded-lg border border-violet-500/20 bg-violet-500/5 p-4">
            <p className="text-sm leading-6 text-violet-200">
              Dates are optional, but both are required to calculate
              refund-window eligibility. Supplied dates must be verified
              before a final rejection.
            </p>
          </div>

        </div>

        {/* Error */}
        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div className="space-y-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            <p>{success}</p>

            {createdDecisionId && (
              <button
                type="button"
                onClick={() => navigate("/history")}
                className="font-semibold underline underline-offset-4 hover:text-emerald-200"
              >
                View Decision History
              </button>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-3 border-t border-slate-700/70 pt-5">

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-violet-400/30 bg-violet-600 px-5 py-3 text-base font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Refund Request"
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate("/history")}
            className="rounded-lg border border-slate-600 bg-[#101827] px-5 py-3 text-base font-medium text-slate-300 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white"
          >
            View History
          </button>

        </div>

      </form>
    </div>
  );
}
