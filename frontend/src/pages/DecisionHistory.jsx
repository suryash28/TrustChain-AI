import { useEffect, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { getDecisions } from "../services/api";

export default function DecisionHistory() {
  const [decisions, setDecisions] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDecisions = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getDecisions();
      setDecisions(Array.isArray(data) ? data : data?.items ?? []);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load decision history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDecisions();
  }, []);

  const filtered = decisions.filter((item) => {
    const query = search.toLowerCase();

    return (
      String(item.decision_id || "").toLowerCase().includes(query) ||
      String(item.customer_id || "").toLowerCase().includes(query) ||
      String(item.order_id || "").toLowerCase().includes(query) ||
      String(item.status || "").toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-cyan-400">RECORDS</p>
          <h1 className="mt-1 text-3xl font-bold text-white">
            Decision History
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Browse previously submitted refund requests.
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

      <div className="flex items-center gap-3 rounded-lg border border-slate-800 bg-[#111a2b] px-4">
        <Search size={18} className="text-slate-500" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by decision, customer, order or status..."
          className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-500"
        />
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#111a2b]">
        {loading ? (
          <p className="p-6 text-slate-400">Loading decision records...</p>
        ) : filtered.length === 0 ? (
          <p className="p-6 text-slate-400">
            No matching decision records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900/70 text-slate-400">
                <tr>
                  <th className="p-4">Decision ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Order</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Confidence</th>
                  <th className="p-4">Created</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((item) => (
                  <tr
                    key={item.decision_id}
                    className="border-t border-slate-800 text-slate-300"
                  >
                    <td className="whitespace-nowrap p-4">
                      {item.decision_id}
                    </td>
                    <td className="p-4">{item.customer_id}</td>
                    <td className="p-4">{item.order_id}</td>
                    <td className="whitespace-nowrap p-4">
                      ₹{Number(item.amount || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="p-4">{item.status}</td>
                    <td className="p-4">{item.confidence ?? 0}</td>
                    <td className="whitespace-nowrap p-4">
                      {item.created_at
                        ? new Date(item.created_at).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}