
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

  const getStatusStyle = (status) => {
    const normalized = String(status || "").toUpperCase();

    if (normalized === "APPROVED") {
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    }

    if (normalized === "REJECTED") {
      return "border-red-500/30 bg-red-500/10 text-red-300";
    }

    if (normalized === "MANUAL_REVIEW") {
      return "border-violet-500/30 bg-violet-500/10 text-violet-300";
    }

    if (normalized === "REQUEST_MORE_INFORMATION") {
      return "border-amber-500/30 bg-amber-500/10 text-amber-300";
    }

    return "border-slate-600 bg-slate-700/30 text-slate-300";
  };

  return (
    <div className="w-full min-w-0 space-y-7">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold tracking-wider text-violet-400">
            RECORDS
          </p>

          <h1 className="mt-1 text-3xl font-bold text-white">
            Decision History
          </h1>

          <p className="mt-2 text-base text-slate-400">
            Browse previously submitted refund requests.
          </p>
        </div>

        <button
          onClick={loadDecisions}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-violet-500/30 bg-[#172235] px-4 py-3 text-sm font-medium text-slate-300 transition hover:border-violet-400/50 hover:bg-violet-500/10 hover:text-white disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-3 rounded-xl border border-violet-500/20 bg-[#172235] px-4 transition focus-within:border-violet-400/50">
        <Search size={19} className="shrink-0 text-violet-400" />

        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by decision, customer, order or status..."
          className="w-full bg-transparent py-4 text-base text-white outline-none placeholder:text-slate-500"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Decision Records */}
      <div className="overflow-hidden rounded-xl border border-violet-500/20 bg-[#172235]">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/70 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Refund Decision Records
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Previously processed customer requests
            </p>
          </div>

          <span className="rounded-lg border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-sm font-medium text-violet-300">
            {filtered.length} Records
          </span>
        </div>

        {loading ? (
          <p className="p-6 text-base text-slate-400">
            Loading decision records...
          </p>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center">
            <Search size={28} className="mx-auto mb-3 text-slate-500" />

            <p className="text-base font-medium text-slate-300">
              No matching decision records found.
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Try searching with another decision, customer or order ID.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">

              <thead className="bg-[#101827] text-slate-400">
                <tr>
                  <th className="whitespace-nowrap px-5 py-4 font-semibold">
                    Decision ID
                  </th>

                  <th className="whitespace-nowrap px-5 py-4 font-semibold">
                    Customer
                  </th>

                  <th className="whitespace-nowrap px-5 py-4 font-semibold">
                    Order
                  </th>

                  <th className="whitespace-nowrap px-5 py-4 font-semibold">
                    Amount
                  </th>

                  <th className="whitespace-nowrap px-5 py-4 font-semibold">
                    Status
                  </th>

                  <th className="whitespace-nowrap px-5 py-4 font-semibold">
                    Confidence
                  </th>

                  <th className="whitespace-nowrap px-5 py-4 font-semibold">
                    Created
                  </th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((item) => (
                  <tr
                    key={item.decision_id}
                    className="border-t border-slate-700/60 text-slate-300 transition hover:bg-violet-500/[0.04]"
                  >
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-violet-300">
                      {item.decision_id}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      {item.customer_id}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      {item.order_id}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-medium text-white">
                      ₹{Number(item.amount || 0).toLocaleString("en-IN")}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`inline-flex rounded-md border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="font-semibold text-violet-300">
                        {item.confidence ?? 0}%
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-400">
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
