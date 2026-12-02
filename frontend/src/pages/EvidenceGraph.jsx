
import { useEffect, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { getDecisions, getDecisionEvidence } from "../services/api";

function GraphNode({ title, subtitle, color }) {
  return (
    <div
      style={{
        minWidth: 190,
        padding: 15,
        border: `1px solid ${color}`,
        borderRadius: 12,
        background: "#172235",
        color: "#fff",
        boxShadow: "0 5px 20px rgba(0,0,0,0.25)",
      }}
    >
      <div style={{ color, fontWeight: 700, fontSize: 13 }}>
        {title}
      </div>

      <div
        style={{
          marginTop: 7,
          color: "#a3afc2",
          fontSize: 12,
          lineHeight: 1.6,
          maxWidth: 210,
          overflowWrap: "anywhere",
          whiteSpace: "pre-line",
        }}
      >
        {subtitle}
      </div>
    </div>
  );
}

const makeNode = (id, position, title, subtitle, color) => ({
  id,
  position,
  data: {
    label: (
      <GraphNode
        title={title}
        subtitle={subtitle}
        color={color}
      />
    ),
  },
  style: {
    background: "transparent",
    border: "none",
    padding: 0,
    width: "auto",
  },
});

export default function EvidenceGraph() {
  const [decisions, setDecisions] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [graphData, setGraphData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getDecisions();
        const records = Array.isArray(data) ? data : data?.items ?? [];

        setDecisions(records);

        if (records.length > 0) {
          setSelectedId(records[0].decision_id);
        }
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Unable to load decisions. Check backend connection."
        );
      }
    };

    load();
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setGraphData(null);
      return;
    }

    const loadEvidence = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getDecisionEvidence(selectedId);
        setGraphData(data);
      } catch (err) {
        setGraphData(null);
        setError(
          err.response?.data?.detail ||
            "Unable to load evidence for this decision."
        );
      } finally {
        setLoading(false);
      }
    };

    loadEvidence();
  }, [selectedId]);

  const { nodes, edges } = useMemo(() => {
    if (!graphData?.decision) {
      return { nodes: [], edges: [] };
    }

    const decision = graphData.decision;
    const evidence = graphData.evidence || [];

    const generatedNodes = [
      makeNode(
        "decision",
        { x: 0, y: 190 },
        "REFUND REQUEST",
        `Order: ${decision.order_id}\nAmount: ₹${decision.amount}`,
        "#A78BFA"
      ),
    ];

    const generatedEdges = [];

    if (evidence.length === 0) {
      generatedNodes.push(
        makeNode(
          "no-evidence",
          { x: 330, y: 190 },
          "NO EVIDENCE",
          "No evidence records are stored for this decision.",
          "#9879D5"
        )
      );

      generatedEdges.push({
        id: "decision-no-evidence",
        source: "decision",
        target: "no-evidence",
        animated: true,
        style: { stroke: "#9879D5" },
      });
    } else {
      evidence.forEach((item, index) => {
        const role = item.source_type || "unknown";
        const isCustomer = role.startsWith("customer_upload:");
        const title = isCustomer
          ? "CUSTOMER EVIDENCE"
          : "POLICY / SYSTEM EVIDENCE";

        const subtitle = [
          `Role: ${role.replace("customer_upload:", "")}`,
          `Source: ${item.source}`,
          `Claim: ${item.claim}`,
          `Reliability: ${item.reliability ?? "Not specified"}`,
        ].join("\n");

        const nodeId = `evidence-${item.evidence_id}`;

        generatedNodes.push(
          makeNode(
            nodeId,
            { x: 340, y: index * 160 },
            title,
            subtitle,
            isCustomer ? "#C084FC" : "#8B5CF6"
          )
        );

        generatedEdges.push({
          id: `decision-${nodeId}`,
          source: "decision",
          target: nodeId,
          animated: true,
          markerEnd: { type: MarkerType.ArrowClosed },
          style: {
            stroke: isCustomer ? "#C084FC" : "#8B5CF6",
          },
        });
      });
    }

    const evaluationY = Math.max(
      190,
      ((evidence.length - 1) * 160) / 2
    );

    generatedNodes.push(
      makeNode(
        "evaluation",
        { x: 720, y: evaluationY },
        "AI EVALUATION",
        `Status: ${decision.status}\nConfidence: ${decision.confidence}%\n${decision.explanation || ""}`,
        "#A78BFA"
      )
    );

    if (evidence.length === 0) {
      generatedEdges.push({
        id: "no-evidence-evaluation",
        source: "no-evidence",
        target: "evaluation",
        animated: true,
        markerEnd: { type: MarkerType.ArrowClosed },
        style: { stroke: "#9879D5" },
      });
    } else {
      evidence.forEach((item) => {
        generatedEdges.push({
          id: `evaluation-${item.evidence_id}`,
          source: `evidence-${item.evidence_id}`,
          target: "evaluation",
          markerEnd: { type: MarkerType.ArrowClosed },
          style: { stroke: "#8B5CF6" },
        });
      });
    }

    generatedNodes.push(
      makeNode(
        "final-decision",
        { x: 1100, y: evaluationY },
        "FINAL DECISION",
        `Decision: ${decision.status}\nOrder: ${decision.order_id}`,
        "#C084FC"
      )
    );

    generatedEdges.push({
      id: "evaluation-final",
      source: "evaluation",
      target: "final-decision",
      animated: true,
      markerEnd: { type: MarkerType.ArrowClosed },
      style: { stroke: "#C084FC" },
    });

    return {
      nodes: generatedNodes,
      edges: generatedEdges,
    };
  }, [graphData]);

  const panelClass =
    "rounded-xl border border-violet-500/20 bg-[#172235] p-5";

  return (
    <div className="w-full min-w-0 space-y-7">

      {/* Page Header */}
      <div>
        <p className="text-sm font-semibold tracking-wider text-violet-400">
          PROVENANCE VISUALIZATION
        </p>

        <h1 className="mt-1 text-3xl font-bold text-white">
          Evidence Graph
        </h1>

        <p className="mt-2 text-base text-slate-400">
          Explore how stored evidence relates to each refund decision.
        </p>
      </div>

      {/* Decision Selector */}
      <section className={panelClass}>
        <label className="mb-3 block text-base font-medium text-slate-300">
          Select Decision
        </label>

        <select
          value={selectedId}
          onChange={(event) => setSelectedId(event.target.value)}
          className="w-full max-w-xl rounded-lg border border-slate-700 bg-[#101827] p-3.5 text-base text-white outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/15"
        >
          <option value="">Choose a decision</option>

          {decisions.map((item) => (
            <option
              key={item.decision_id}
              value={item.decision_id}
            >
              {item.order_id} — {item.status} — {item.decision_id}
            </option>
          ))}
        </select>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <p className="rounded-lg border border-violet-500/20 bg-[#172235] p-4 text-sm text-slate-400">
          Loading evidence graph...
        </p>
      )}

      {/* Empty State */}
      {!loading && decisions.length === 0 && (
        <p className="rounded-lg border border-violet-500/20 bg-[#172235] p-4 text-sm text-slate-400">
          No decisions available. Create a refund decision first.
        </p>
      )}

      {graphData && !loading && (
        <>
          {/* Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-3">

            <div className={panelClass}>
              <p className="text-sm text-slate-400">
                Decision Status
              </p>

              <p className="mt-2 text-lg font-semibold text-violet-300">
                {graphData.decision.status}
              </p>
            </div>

            <div className={panelClass}>
              <p className="text-sm text-slate-400">
                Evidence Records
              </p>

              <p className="mt-2 text-2xl font-bold text-white">
                {graphData.evidence?.length || 0}
              </p>
            </div>

            <div className={panelClass}>
              <p className="text-sm text-slate-400">
                Audit Events
              </p>

              <p className="mt-2 text-2xl font-bold text-white">
                {graphData.audit_logs?.length || 0}
              </p>
            </div>

          </div>

          {/* Evidence Relationship Map */}
          <section className="overflow-hidden rounded-xl border border-violet-500/20 bg-[#172235]">

            <div className="border-b border-slate-700/70 p-5">
              <h2 className="text-lg font-semibold text-white">
                Evidence Relationship Map
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Decision → Evidence → AI Evaluation → Final Decision
              </p>
            </div>

            <div
              style={{
                height: 560,
                width: "100%",
                background: "#101827",
              }}
            >
              <ReactFlow
                nodes={nodes}
                edges={edges}
                fitView
                fitViewOptions={{ padding: 0.2 }}
                nodesDraggable
                nodesConnectable={false}
                elementsSelectable
              >
                <Background
                  color="#475569"
                  gap={20}
                  variant="dots"
                />

                <Controls
                  style={{
                    background: "#172235",
                    border: "1px solid #475569",
                  }}
                />

                <MiniMap
                  nodeColor="#A78BFA"
                  maskColor="rgba(10, 15, 30, 0.7)"
                  style={{
                    background: "#172235",
                    border: "1px solid #475569",
                  }}
                />
              </ReactFlow>
            </div>
          </section>

          {/* Evidence Records */}
          <section className={panelClass}>
            <h2 className="text-lg font-semibold text-white">
              Evidence Records
            </h2>

            <div className="mt-5 space-y-3">
              {(graphData.evidence || []).map((item) => (
                <div
                  key={item.evidence_id}
                  className="rounded-lg border border-slate-700 bg-[#101827] p-4 transition hover:border-violet-500/30"
                >
                  <p className="text-base font-semibold text-violet-300">
                    {item.source_type}
                  </p>

                  <p className="mt-2 break-all text-sm text-slate-400">
                    {item.source}
                  </p>

                  <p className="mt-2 text-sm text-slate-300">
                    {item.claim}
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    Evidence ID: {item.evidence_id}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
