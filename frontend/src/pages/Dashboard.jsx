
import { useEffect, useState } from "react";
import {
  Activity,
  CheckCircle2,
  Clock3,
  XCircle,
  ShieldCheck,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

import { getDecisions } from "../services/api";
import StatCard from "../components/StatCard";
import DecisionChart from "../components/DecisionChart";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const getStatusStyle = (status) => {
  const styles = {
    APPROVED: "bg-emerald-500/10 text-emerald-400",
    REJECTED: "bg-red-500/10 text-red-400",
    PENDING: "bg-amber-500/10 text-amber-400",
    MANUAL_REVIEW: "bg-orange-500/10 text-orange-400",
    REQUEST_MORE_INFORMATION: "bg-violet-500/10 text-violet-300",
  };

  return styles[status?.toUpperCase()] || "bg-slate-700 text-slate-300";
};

export default function Dashboard() {
  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDecisions = async () => {
    try {
      setError("");
      setLoading(true);

      const data = await getDecisions();
      setDecisions(Array.isArray(data) ? data : data?.items ?? []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load decisions. Check whether the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDecisions();
  }, []);

  const approved = decisions.filter(
    (item) => item.status?.toUpperCase() === "APPROVED"
  ).length;

  const rejected = decisions.filter(
    (item) => item.status?.toUpperCase() === "REJECTED"
  ).length;

  const pending = decisions.filter((item) =>
    [
      "PENDING",
      "MANUAL_REVIEW",
      "REQUEST_MORE_INFORMATION",
    ].includes(item.status?.toUpperCase())
  ).length;

  const averageConfidence = decisions.length
    ? (
        decisions.reduce(
          (total, item) => total + Number(item.confidence || 0),
          0
        ) / decisions.length
      ).toFixed(2)
    : "0.00";

  const recentDecisions = [...decisions]
    .sort(
      (a, b) =>
        new Date(b.created_at || 0) - new Date(a.created_at || 0)
    )
    .slice(0, 5);

  return (
    <div className="w-full min-w-0 space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium tracking-wider text-violet-400">
            OVERVIEW
          </p>

          <h1 className="mt-1 text-3xl font-bold text-white">
            TrustChain Dashboard
          </h1>

          <p className="mt-2 text-base text-slate-400">
            Monitor AI decisions, confidence and review activity.
          </p>
        </div>

        <button
          onClick={loadDecisions}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-violet-500/30 bg-violet-500/5 px-4 py-2.5 text-sm text-slate-200 transition hover:border-violet-400/60 hover:bg-violet-500/10 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-8 text-base text-slate-400">
          Loading dashboard...
        </p>
      ) : (
        <>
          {/* Statistics */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Decisions"
              value={decisions.length}
              subtitle="All recorded decisions"
              icon={Activity}
            />

            <StatCard
              title="Approved"
              value={approved}
              subtitle="Approved decisions"
              icon={CheckCircle2}
            />

            <StatCard
              title="Rejected"
              value={rejected}
              subtitle="Rejected decisions"
              icon={XCircle}
            />

            <StatCard
              title="Awaiting Action"
              value={pending}
              subtitle="Pending, review or more information"
              icon={Clock3}
            />
          </div>

          {/* Charts and Confidence */}
          <div className="grid min-w-0 gap-5 xl:grid-cols-12">
            <section className="min-w-0 xl:col-span-9">
              <DecisionChart decisions={decisions} />
            </section>

            <section className="rounded-xl border border-violet-500/20 bg-[#172235] p-5 xl:col-span-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="shrink-0 text-violet-400" size={21} />

                <h2 className="text-base font-semibold text-white">
                  Decision Confidence
                </h2>
              </div>

              <p className="mt-6 text-4xl font-bold text-violet-400">
                {averageConfidence}
              </p>

              <p className="mt-2 text-sm text-slate-400">
                Average stored confidence score
              </p>

              <div className="mt-5 rounded-lg border border-slate-700 bg-[#101827] p-3">
                <div className="flex items-start gap-2 text-sm leading-5 text-slate-300">
                  <AlertTriangle
                    size={16}
                    className="mt-0.5 shrink-0 text-amber-400"
                  />

                  <span>
                    Confidence is a heuristic score, not a calibrated probability.
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Recent Decisions */}
          <section className="overflow-hidden rounded-xl border border-violet-500/15 bg-[#172235]">
            <div className="border-b border-slate-700/70 p-5">
              <h2 className="text-lg font-semibold text-white">
                Recent Decisions
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Latest five recorded decisions
              </p>
            </div>

            {recentDecisions.length === 0 ? (
              <p className="p-6 text-base text-slate-400">
                No decisions recorded yet. Create your first decision.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[15px]">
                  <thead className="bg-[#111a2b] text-slate-300">
                    <tr>
                      <th className="p-4">Decision ID</th>
                      <th className="p-4">Order ID</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Confidence</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentDecisions.map((item) => (
                      <tr
                        key={item.decision_id}
                        className="border-t border-slate-700/60 text-slate-300 transition hover:bg-violet-500/5"
                      >
                        <td className="max-w-48 truncate p-4 font-mono text-sm">
                          {item.decision_id}
                        </td>

                        <td className="p-4">{item.order_id}</td>

                        <td className="p-4">
                          {formatCurrency(item.amount)}
                        </td>

                        <td className="p-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-sm font-medium ${getStatusStyle(item.status)}`}
                          >
                            {item.status?.replaceAll("_", " ")}
                          </span>
                        </td>

                        <td className="p-4">
                          {Number(item.confidence || 0).toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
