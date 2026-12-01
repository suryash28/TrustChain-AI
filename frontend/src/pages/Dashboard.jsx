import { useEffect, useState } from "react";
import {
  Activity,
  CheckCircle2,
  Clock3,
  XCircle,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { getDecisions } from "../services/api";
import StatCard from "../components/StatCard";
import DecisionChart from "../components/DecisionChart";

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

  const pending = decisions.filter(
    (item) =>
      ["PENDING", "MANUAL_REVIEW", "REQUEST_MORE_INFORMATION"].includes(
        item.status?.toUpperCase()
      )
  ).length;

  const averageConfidence = decisions.length
    ? (
        decisions.reduce(
          (total, item) => total + Number(item.confidence || 0),
          0
        ) / decisions.length
      ).toFixed(2)
    : "0.00";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-cyan-400">OVERVIEW</p>
          <h1 className="mt-1 text-3xl font-bold text-white">
            TrustChain Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Monitor AI decisions, confidence and review activity.
          </p>
        </div>

        <button
          onClick={loadDecisions}
          className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-slate-400">Loading dashboard...</p>
      ) : (
        <>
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
              title="Pending Review"
              value={pending}
              subtitle="Awaiting further processing"
              icon={Clock3}
            />
          </div>

          <div className="grid gap-5 xl:grid-cols-3">
            <section className="rounded-xl border border-slate-800 bg-[#111a2b] p-5 xl:col-span-2">
              <h2 className="font-semibold text-white">
                Decision Activity
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Illustrative weekly activity chart
              </p>
              <div className="mt-5">
                <DecisionChart />
              </div>
            </section>

            <section className="rounded-xl border border-slate-800 bg-[#111a2b] p-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="text-cyan-400" />
                <h2 className="font-semibold text-white">
                  Decision Confidence
                </h2>
              </div>
              <p className="mt-5 text-4xl font-bold text-cyan-400">
                {averageConfidence}
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Average stored confidence score
              </p>
              <p className="mt-5 text-xs leading-5 text-slate-500">
                Confidence values will become evidence-based when the AI
                decision workflow is integrated.
              </p>
            </section>
          </div>

          <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#111a2b]">
            <div className="border-b border-slate-800 p-5">
              <h2 className="font-semibold text-white">Recent Decisions</h2>
            </div>

            {decisions.length === 0 ? (
              <p className="p-6 text-sm text-slate-400">
                No decisions recorded yet. Create your first decision.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-900/60 text-slate-400">
                    <tr>
                      <th className="p-4">Decision ID</th>
                      <th className="p-4">Order ID</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Confidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {decisions.slice(0, 5).map((item) => (
                      <tr
                        key={item.decision_id}
                        className="border-t border-slate-800 text-slate-300"
                      >
                        <td className="p-4">{item.decision_id}</td>
                        <td className="p-4">{item.order_id}</td>
                        <td className="p-4">
                          ₹{Number(item.amount || 0).toLocaleString("en-IN")}
                        </td>
                        <td className="p-4">{item.status}</td>
                        <td className="p-4">{item.confidence ?? 0}</td>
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