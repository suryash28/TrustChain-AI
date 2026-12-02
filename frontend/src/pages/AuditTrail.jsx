
import { useEffect, useState } from "react";
import { getAuditDecisions, getDecisionAudit } from "../services/api";
import {
  Clock,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  FileText,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export default function AuditTrail() {
  const [decisions, setDecisions] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [audit, setAudit] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState({});

  const loadDecisions = async () => {
    try {
      setError("");
      const data = await getAuditDecisions();
      setDecisions(data);

      if (data.length > 0) {
        setSelectedId((current) => current || data[0].decision_id);
      }
    } catch {
      setError("Unable to load decisions.");
    }
  };

  const loadAudit = async (id) => {
    if (!id) return;

    try {
      setLoading(true);
      setError("");
      const data = await getDecisionAudit(id);
      setAudit(data);
    } catch {
      setAudit(null);
      setError("Unable to load audit timeline.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDecisions();
  }, []);

  useEffect(() => {
    if (selectedId) loadAudit(selectedId);
    else setAudit(null);
  }, [selectedId]);

  const toggleEvent = (id) => {
    setExpanded((previous) => ({
      ...previous,
      [id]: !previous[id],
    }));
  };

  const formatDate = (date) =>
    date ? new Date(date).toLocaleString() : "N/A";

  const panelClass =
    "rounded-xl border border-violet-500/20 bg-[#172235]";

  return (
    <div className="w-full min-w-0 space-y-7 text-slate-200">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-violet-400">
            TRANSPARENCY & ACCOUNTABILITY
          </p>

          <h1 className="mt-1 text-3xl font-bold text-white">
            Audit Trail
          </h1>

          <p className="mt-2 text-base text-slate-400">
            Track every recorded step of an AI refund decision.
          </p>
        </div>

        <button
          onClick={() => loadAudit(selectedId)}
          disabled={!selectedId || loading}
          className="flex items-center gap-2 rounded-lg border border-violet-500/30 bg-[#172235] px-4 py-3 text-sm font-semibold text-violet-300 transition hover:bg-violet-500/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Decision Selector */}
      <section className={`${panelClass} p-5`}>
        <label className="mb-3 block text-sm font-medium text-slate-300">
          Select Decision
        </label>

        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-[#101827] p-3.5 text-base text-white outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/15"
        >
          <option value="">Select a decision</option>

          {decisions.map((item) => (
            <option key={item.decision_id} value={item.decision_id}>
              {item.order_id} — {item.status}
            </option>
          ))}
        </select>
      </section>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <p className="rounded-lg border border-violet-500/20 bg-[#172235] p-4 text-sm text-slate-400">
          Loading audit events...
        </p>
      )}

      {/* Empty State */}
      {!loading && decisions.length === 0 && !error && (
        <div className={`${panelClass} p-6 text-center`}>
          <FileText size={28} className="mx-auto mb-3 text-violet-400" />
          <p className="text-base font-medium text-slate-300">
            No decisions available.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Create a refund decision to view its audit trail.
          </p>
        </div>
      )}

      {/* Audit Details */}
      {audit && !loading && (
        <>
          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-3">

            <div className={`${panelClass} p-5`}>
              <div className="mb-4 inline-flex rounded-lg bg-violet-500/10 p-2.5">
                <FileText className="text-violet-400" size={21} />
              </div>

              <p className="text-sm text-slate-400">
                Order ID
              </p>

              <h2 className="mt-2 break-all text-xl font-semibold text-white">
                {audit.order_id}
              </h2>
            </div>

            <div className={`${panelClass} p-5`}>
              <div className="mb-4 inline-flex rounded-lg bg-violet-500/10 p-2.5">
                <Clock className="text-violet-400" size={21} />
              </div>

              <p className="text-sm text-slate-400">
                Total Events
              </p>

              <h2 className="mt-2 text-2xl font-bold text-white">
                {audit.total_events}
              </h2>
            </div>

            <div className={`${panelClass} p-5`}>
              <div className="mb-4 inline-flex rounded-lg bg-violet-500/10 p-2.5">
                <ShieldCheck className="text-violet-400" size={21} />
              </div>

              <p className="text-sm text-slate-400">
                Decision Status
              </p>

              <h2 className="mt-2 break-words text-xl font-semibold text-violet-300">
                {audit.decision_status}
              </h2>
            </div>

          </div>

          {/* Timeline */}
          <section className={`${panelClass} p-5 sm:p-6`}>
            <div className="mb-6 border-b border-slate-700/70 pb-4">
              <h2 className="text-xl font-semibold text-white">
                Decision Execution Timeline
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Chronological record of the AI decision workflow
              </p>
            </div>

            {audit.events.length === 0 ? (
              <p className="text-sm text-slate-400">
                No audit events found.
              </p>
            ) : (
              <div className="space-y-5">
                {audit.events.map((event, index) => (
                  <div key={event.id} className="relative flex gap-4">

                    {/* Timeline Indicator */}
                    <div className="flex flex-col items-center">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300">
                        <ShieldCheck size={19} />
                      </div>

                      {index !== audit.events.length - 1 && (
                        <div className="mt-2 min-h-8 w-px flex-1 bg-violet-500/25" />
                      )}
                    </div>

                    {/* Event Card */}
                    <div className="mb-2 min-w-0 flex-1 rounded-lg border border-slate-700/80 bg-[#101827] p-4 transition hover:border-violet-500/30">

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-base font-semibold capitalize text-white">
                          {event.event_type.replaceAll("_", " ")}
                        </h3>

                        <span className="text-xs text-slate-500">
                          {formatDate(event.created_at)}
                        </span>
                      </div>

                      <p className="mt-2 text-sm leading-6 text-slate-400">
                        {event.description}
                      </p>

                      <button
                        onClick={() => toggleEvent(event.id)}
                        className="mt-4 flex items-center gap-2 text-sm font-medium text-violet-300 transition hover:text-violet-200"
                      >
                        {expanded[event.id] ? "Hide details" : "View details"}

                        {expanded[event.id] ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        )}
                      </button>

                      {expanded[event.id] && (
                        <pre className="mt-3 max-h-96 overflow-auto rounded-lg border border-violet-500/15 bg-[#0b1220] p-4 text-xs leading-5 text-violet-200">
                          {JSON.stringify(event.event_data, null, 2)}
                        </pre>
                      )}

                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
