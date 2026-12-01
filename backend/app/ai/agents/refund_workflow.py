import json
import uuid

import json
import uuid

from typing import TypedDict, Any

from langgraph.graph import StateGraph, END

from app.ai.rag.retriever import RAGRetriever
from app.ai.evidence.provenance import create_evidence_record
from app.ai.evidence.conflict_detector import ConflictDetector
from app.ai.evidence.missing_info import MissingInformationDetector
from app.ai.decision.policy_evaluator import PolicyEvaluator
from app.ai.decision.confidence import ConfidenceScorer
from app.ai.decision.audit_logger import AuditLogger

class RefundState(TypedDict, total=False):
    request: dict[str, Any]
    evidence: list[dict[str, Any]]
    retrieved_policy: list[dict[str, Any]]
    policy_evidence: list[dict[str, Any]]
    missing_result: dict[str, Any]
    conflict_result: dict[str, Any]
    policy_evaluation: dict[str, Any]
    confidence_result: dict[str, Any]
    decision: dict[str, Any]
    audit_trace: list[dict[str, Any]]
    audit_path: str


def add_event(state, step, details=None):
    events = list(state.get("audit_trace", []))

    events.append({
        "event_id": str(uuid.uuid4()),
        "step": step,
        "status": "completed",
        "details": details or {},
    })

    return events


# 1. Retrieve policy
def retrieve_policy(state: RefundState):

    request = state["request"]

    query = (
        f"Refund policy for customer request: "
        f"{request.get('reason', '')}"
    )

    retriever = RAGRetriever()
    results = retriever.search(query, top_k=3)

    return {
        "retrieved_policy": results,
        "audit_trace": add_event(
            state,
            "policy_retrieval",
            {"retrieved_chunks": len(results)}
        )
    }


# 2. Create policy provenance records
def record_provenance(state: RefundState):

    records = []

    for item in state.get("retrieved_policy", []):

        records.append(
            create_evidence_record(
                content=item["text"],
                source=item["source"],
                source_type=item["source_type"],
                evidence_role="policy_reference",
                page=item.get("page"),
                chunk_id=item.get("chunk_id"),
                similarity_score=item.get("similarity_score"),
            )
        )

    return {
        "policy_evidence": records,
        "audit_trace": add_event(
            state,
            "evidence_provenance",
            {"records_created": len(records)}
        )
    }


# 3. Check missing information
def check_missing(state: RefundState):

    detector = MissingInformationDetector()

    result = detector.detect(
        request=state["request"],
        evidence=state.get("evidence", []),
    )

    return {
        "missing_result": result,
        "audit_trace": add_event(
            state,
            "missing_information_check",
            {"missing_count": result["missing_count"]}
        )
    }


# 4. Detect conflicts
def detect_conflicts(state: RefundState):

    detector = ConflictDetector()

    result = detector.detect(
        state.get("evidence", [])
    )

    return {
        "conflict_result": result,
        "audit_trace": add_event(
            state,
            "conflict_detection",
            {"conflict_count": result["conflict_count"]}
        )
    }


# 5. Evaluate policy using Groq
def evaluate_policy(state: RefundState):

    evaluator = PolicyEvaluator()

    result = evaluator.evaluate(
        request=state["request"],
        policy_evidence=state.get("policy_evidence", []),
        customer_evidence=state.get("evidence", []),
    )

    return {
        "policy_evaluation": result,
        "audit_trace": add_event(
            state,
            "policy_evaluation",
            {
                "recommendation": result["recommendation"],
                "policy_match": result["policy_match"],
            }
        )
    }


# 6. Calculate confidence
def calculate_confidence(state: RefundState):

    scorer = ConfidenceScorer()

    result = scorer.calculate(
        evidence=state.get("evidence", []),
        policy_evaluation=state["policy_evaluation"],
        missing_result=state["missing_result"],
        conflict_result=state["conflict_result"],
    )

    return {
        "confidence_result": result,
        "audit_trace": add_event(
            state,
            "confidence_scoring",
            {
                "score": result["confidence_score"],
                "level": result["confidence_level"],
            }
        )
    }


# 7. Apply deterministic decision rules
def finalize_decision(state: RefundState):

    conflict = state["conflict_result"]
    missing = state["missing_result"]
    evaluation = state["policy_evaluation"]
    confidence = state["confidence_result"]

    recommendation = evaluation["recommendation"]

    if conflict.get("has_conflicts"):
        status = "MANUAL_REVIEW"
        explanation = (
            "Conflicting evidence was detected. "
            "Human investigation is required."
        )

    elif missing.get("has_missing_information"):
        status = "REQUEST_MORE_INFORMATION"
        explanation = (
            "Required information or supporting evidence is missing."
        )

    elif recommendation in {"APPROVE", "REJECT"}:

        if confidence["confidence_score"] < 60:
            status = "MANUAL_REVIEW"
            explanation = (
                "The evidence confidence score is below the "
                "minimum threshold for an automatic decision."
            )
        else:
            status = recommendation
            explanation = evaluation["reasoning"]

    elif recommendation == "REQUEST_MORE_INFORMATION":
        status = "REQUEST_MORE_INFORMATION"
        explanation = evaluation["reasoning"]

    else:
        status = "MANUAL_REVIEW"
        explanation = evaluation["reasoning"]

    decision = {
        "decision_id": str(uuid.uuid4()),
        "customer_id": state["request"].get("customer_id"),
        "order_id": state["request"].get("order_id"),
        "amount": state["request"].get("amount"),
        "status": status,
        "confidence": confidence["confidence_score"],
        "confidence_level": confidence["confidence_level"],
        "explanation": explanation,
        "requires_human_review": status == "MANUAL_REVIEW",
        "policy_match": evaluation["policy_match"],
        "supporting_references": evaluation["supporting_references"],
        "missing_information": missing["missing_information"],
        "conflicts": conflict["conflicts"],
        "confidence_factors": confidence["factors"],
    }

    return {
        "decision": decision,
        "audit_trace": add_event(
            state,
            "final_decision",
            {
                "decision_id": decision["decision_id"],
                "status": status,
                "confidence": decision["confidence"],
            }
        )
    }


# 8. Save audit JSON
def save_audit(state: RefundState):

    logger = AuditLogger()

    path = logger.save_trace(
        decision_id=state["decision"]["decision_id"],
        events=state.get("audit_trace", []),
        final_decision=state["decision"],
    )

    return {
        "audit_path": path,
        "audit_trace": add_event(
            state,
            "audit_export",
            {"file": path}
        )
    }


# Build graph
def build_refund_workflow():

    workflow = StateGraph(RefundState)

    workflow.add_node("retrieve_policy", retrieve_policy)
    workflow.add_node("record_provenance", record_provenance)
    workflow.add_node("check_missing", check_missing)
    workflow.add_node("detect_conflicts", detect_conflicts)
    workflow.add_node("evaluate_policy", evaluate_policy)
    workflow.add_node("calculate_confidence", calculate_confidence)
    workflow.add_node("finalize_decision", finalize_decision)
    workflow.add_node("save_audit", save_audit)

    workflow.set_entry_point("retrieve_policy")

    workflow.add_edge("retrieve_policy", "record_provenance")
    workflow.add_edge("record_provenance", "check_missing")
    workflow.add_edge("check_missing", "detect_conflicts")
    workflow.add_edge("detect_conflicts", "evaluate_policy")
    workflow.add_edge("evaluate_policy", "calculate_confidence")
    workflow.add_edge("calculate_confidence", "finalize_decision")
    workflow.add_edge("finalize_decision", "save_audit")
    workflow.add_edge("save_audit", END)

    return workflow.compile()


if __name__ == "__main__":

    sample_request = {
        "customer_id": "CUST-1001",
        "order_id": "ORD-501",
        "amount": 10000,
        "reason": "Product received in damaged condition",
    }

    sample_evidence = []

    app = build_refund_workflow()

    result = app.invoke({
        "request": sample_request,
        "evidence": sample_evidence,
        "audit_trace": [],
    })

    print("\n========== TRUSTCHAIN AI DECISION ==========")
    print(json.dumps(result["decision"], indent=4))

    print("\n========== AUDIT TRACE ==========")
    print(json.dumps(result["audit_trace"], indent=4))

    print("\nAudit JSON saved at:")
    print(result["audit_path"])