
import { useEffect, useState } from "react";
import { getFeedbackAnalytics } from "../services/api";
import {
  BarChart3,
  CheckCircle,
  XCircle,
  Users,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

function MetricCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-xl border border-violet-500/20 bg-[#172235] p-5 transition hover:border-violet-500/40">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-400">{title}</p>
        <div className="rounded-lg bg-violet-500/10 p-2.5">
          <Icon className="text-violet-300" size={21} />
        </div>
      </div>

      <h2 className="mt-4 text-3xl font-bold text-white">
        {value}
      </h2>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
}

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError("");
      const result = await getFeedbackAnalytics();
      setData(result);
    } catch {
      setError("Unable to load analytics data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const panelClass =
    "rounded-xl border border-violet-500/20 bg-[#172235]";

  if (loading) {
    return (
      <div className={`${panelClass} flex items-center gap-3 p-6`}>
        <RefreshCw size={19} className="animate-spin text-violet-400" />
        <p className="text-sm text-slate-400">
          Loading analytics...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-[#172235] p-5">
        <div className="flex items-center gap-2 text-red-300">
          <AlertCircle size={19} />
          <span className="text-sm">{error}</span>
        </div>

        <button
          onClick={loadAnalytics}
          className="mt-4 rounded-lg border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-sm font-medium text-violet-300 transition hover:bg-violet-500/20"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  const approved = data.actual_outcomes.approved;
  const rejected = data.actual_outcomes.rejected;
  const total = approved + rejected;

  const approvalWidth = total ? (approved / total) * 100 : 0;
  const rejectionWidth = total ? (rejected / total) * 100 : 0;

  return (
    <div className="w-full min-w-0 space-y-7 text-slate-200">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-violet-400">
            PERFORMANCE & INSIGHTS
          </p>

          <h1 className="mt-1 text-3xl font-bold text-white">
            Analytics Dashboard
          </h1>

          <p className="mt-2 text-base text-slate-400">
            Feedback-driven performance insights.
          </p>
        </div>

        <button
          onClick={loadAnalytics}
          className="flex items-center gap-2 rounded-lg border border-violet-500/30 bg-[#172235] px-4 py-3 text-sm font-semibold text-violet-300 transition hover:bg-violet-500/10"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Feedback"
          value={data.total_feedback_submissions}
          icon={Users}
          description="All submitted feedback records"
        />

        <MetricCard
          title="Reviewed Decisions"
          value={data.reviewed_decisions}
          icon={BarChart3}
          description="Latest feedback per decision"
        />

        <MetricCard
          title="AI Marked Correct"
          value={data.ai_correct}
          icon={CheckCircle}
          description="Correct according to reviewers"
        />

        <MetricCard
          title="AI Marked Incorrect"
          value={data.ai_incorrect}
          icon={XCircle}
          description="Incorrect according to reviewers"
        />
      </div>

      {/* Accuracy and Outcome Distribution */}
      <div className="grid min-w-0 gap-6 lg:grid-cols-2">

        {/* Reviewed Decision Accuracy */}
        <section className={`${panelClass} min-w-0 p-5 sm:p-6`}>
          <div className="border-b border-slate-700/70 pb-4">
            <h2 className="text-lg font-semibold text-white">
              Reviewed Decision Accuracy
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Accuracy based on reviewer feedback
            </p>
          </div>

          <div className="mt-6 flex items-end gap-2">
            <span className="text-5xl font-bold text-violet-300">
              {data.reviewed_decision_accuracy}%
            </span>
          </div>

          <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-700/80">
            <div
              className="h-full rounded-full bg-violet-400 transition-all duration-500"
              style={{
                width: `${data.reviewed_decision_accuracy}%`,
              }}
            />
          </div>

          <p className="mt-5 text-sm leading-6 text-slate-400">
            Calculated using the latest reviewer feedback for each decision.
            This is not overall model accuracy.
          </p>
        </section>

        {/* Actual Outcome Distribution */}
        <section className={`${panelClass} min-w-0 p-5 sm:p-6`}>
          <div className="border-b border-slate-700/70 pb-4">
            <h2 className="text-lg font-semibold text-white">
              Actual Outcome Distribution
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Approved and rejected decisions
            </p>
          </div>

          <div className="mt-6 space-y-6">

            {/* Approved */}
            <div>
              <div className="mb-2 flex justify-between gap-3 text-sm">
                <span className="font-medium text-slate-300">
                  Approved
                </span>

                <span className="font-semibold text-violet-300">
                  {approved}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-700/80">
                <div
                  className="h-full rounded-full bg-violet-400 transition-all duration-500"
                  style={{ width: `${approvalWidth}%` }}
                />
              </div>
            </div>

            {/* Rejected */}
            <div>
              <div className="mb-2 flex justify-between gap-3 text-sm">
                <span className="font-medium text-slate-300">
                  Rejected
                </span>

                <span className="font-semibold text-violet-400">
                  {rejected}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-700/80">
                <div
                  className="h-full rounded-full bg-[#6D4BC3] transition-all duration-500"
                  style={{ width: `${rejectionWidth}%` }}
                />
              </div>
            </div>

          </div>

          <p className="mt-6 text-sm leading-6 text-slate-400">
            Based on latest feedback per reviewed decision.
          </p>
        </section>

      </div>
    </div>
  );
}
