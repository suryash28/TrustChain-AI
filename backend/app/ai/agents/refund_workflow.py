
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


# ============================================================
# WORKFLOW STATE
# ============================================================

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
    existing_decision_id: str
    audit_file_id: str


# ============================================================
# AUDIT EVENT HELPER
# ============================================================

def add_event(state, step, details=None):

    events = list(state.get("audit_trace", []))

    events.append({
        "event_id": str(uuid.uuid4()),
        "step": step,
        "status": "completed",
        "details": details or {},
    })

    return events


# ============================================================
# 1. RETRIEVE POLICY USING MULTIPLE QUERIES
# ============================================================

def retrieve_policy(state: RefundState):

    request = state["request"]
    reason = request.get("reason", "")

    queries = [
        "General refund eligibility and 7 calendar days "
        "from product delivery",

        f"Refund policy requirements for this claim: {reason}",

        "Refund approval and rejection conditions "
        "based on sufficient reliable evidence",

        "Conflicting evidence, incomplete records "
        "and mandatory manual review conditions",
    ]

    retriever = RAGRetriever()

    retrieved_chunks = {}

    for query in queries:

        results = retriever.search(query, top_k=3)

        for item in results:

            chunk_id = item["chunk_id"]

            if chunk_id not in retrieved_chunks:
                retrieved_chunks[chunk_id] = item

            else:
                if (
                    item["similarity_score"]
                    > retrieved_chunks[chunk_id]["similarity_score"]
                ):
                    retrieved_chunks[chunk_id] = item

    results = sorted(
        retrieved_chunks.values(),
        key=lambda item: item["similarity_score"],
        reverse=True,
    )

    return {
        "retrieved_policy": results,
        "audit_trace": add_event(
            state,
            "policy_retrieval",
            {
                "queries_executed": len(queries),
                "retrieved_chunks": len(results),
                "chunk_ids": [
                    item["chunk_id"] for item in results
                ],
            }
        )
    }


# ============================================================
# 2. CREATE POLICY PROVENANCE RECORDS
# ============================================================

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


# ============================================================
# 3. CHECK MISSING INFORMATION AND REFUND ELIGIBILITY
# ============================================================

def check_missing(state: RefundState):

    detector = MissingInformationDetector()

    result = detector.detect(
        request=state["request"],
        evidence=state.get("evidence", []),
    )

    eligibility = result.get("eligibility_check", {})

    return {
        "missing_result": result,
        "audit_trace": add_event(
            state,
            "missing_information_check",
            {
                "missing_count": result.get("missing_count", 0),
                "eligibility_status": eligibility.get(
                    "status", "NOT_CHECKED"
                ),
                "days_elapsed": eligibility.get("days_elapsed"),
                "allowed_days": eligibility.get("allowed_days", 7),
            }
        )
    }


# ============================================================
# 4. DETECT EVIDENCE CONFLICTS
# ============================================================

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
            {
                "conflict_count": result["conflict_count"],
                "has_conflicts": result["has_conflicts"],
            }
        )
    }


# ============================================================
# 5. EVALUATE POLICY USING GROQ
# ============================================================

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


# ============================================================
# 6. CALCULATE EVIDENCE-BASED CONFIDENCE
# ============================================================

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
                "factors": result.get("factors", {}),
            }
        )
    }


# ============================================================
# 7. FINALIZE DECISION WITH DETERMINISTIC RULES
# ============================================================

def finalize_decision(state: RefundState):

    conflict = state["conflict_result"]
    missing = state["missing_result"]
    evaluation = state["policy_evaluation"]
    confidence = state["confidence_result"]

    recommendation = evaluation["recommendation"]

    eligibility_check = missing.get(
        "eligibility_check",
        {
            "status": "NOT_CHECKED",
            "days_elapsed": None,
            "allowed_days": 7,
            "message": "Refund eligibility could not be checked.",
        }
    )

    eligibility_status = eligibility_check.get(
        "status", "NOT_CHECKED"
    )

    # --------------------------------------------------------
    # Combine missing information from both detectors
    # --------------------------------------------------------

    combined_missing = list(
        missing.get("missing_information", [])
    )

    policy_missing = evaluation.get(
        "missing_information", []
    )

    if isinstance(policy_missing, list):

        for item in policy_missing:

            if isinstance(item, dict):
                combined_missing.append(item)

            elif isinstance(item, str) and item.strip():

                combined_missing.append({
                    "field": "policy_requirement",
                    "description": item.strip(),
                    "category": "policy_information",
                })

    # Remove duplicate entries
    unique_missing = []
    seen_missing = set()

    for item in combined_missing:

        key = json.dumps(
            item,
            sort_keys=True,
            ensure_ascii=False,
            default=str,
        )

        if key not in seen_missing:
            seen_missing.add(key)
            unique_missing.append(item)

    # --------------------------------------------------------
    # Apply decision priority
    # --------------------------------------------------------

    # Priority 1: Evidence conflicts
    if conflict.get("has_conflicts"):

        status = "MANUAL_REVIEW"

        explanation = (
            "Conflicting evidence was detected. "
            "Human investigation is required before "
            "a refund decision can be finalized."
        )

    # Priority 2: Outside 7-day window
    # Dates supplied by a customer are not independently verified.
    elif eligibility_status == "OUTSIDE_REFUND_WINDOW":

        status = "MANUAL_REVIEW"

        days_elapsed = eligibility_check.get("days_elapsed")
        allowed_days = eligibility_check.get("allowed_days", 7)

        explanation = (
            f"The supplied dates indicate that the refund request "
            f"was made {days_elapsed} calendar days after delivery, "
            f"outside the {allowed_days}-day refund window. "
            "The dates must be verified against reliable order "
            "and delivery records before a final rejection."
        )

    # Priority 3: Invalid or inconsistent dates
    elif eligibility_status == "INVALID_DATES":

        status = "REQUEST_MORE_INFORMATION"

        explanation = (
            "The supplied delivery and refund request dates are "
            "invalid or inconsistent. Correct date information "
            "is required before eligibility can be evaluated."
        )

    # Priority 4: Dates unavailable
    elif eligibility_status == "NOT_CHECKED":

        status = "REQUEST_MORE_INFORMATION"

        explanation = (
            "Refund eligibility could not be verified because "
            "delivery date or refund request date is missing."
        )

    # Priority 5: Other missing information
    elif unique_missing:

        status = "REQUEST_MORE_INFORMATION"

        explanation = evaluation.get("reasoning") or (
            "Additional information is required to complete "
            "the refund policy evaluation."
        )

    # Priority 6: Policy recommendation and confidence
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

        explanation = evaluation.get("reasoning") or (
            "The refund case requires human investigation."
        )

    # --------------------------------------------------------
    # Build final decision
    # --------------------------------------------------------

    decision = {
        "decision_id": (
            state.get("existing_decision_id")
            or str(uuid.uuid4())
        ),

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

        "missing_information": unique_missing,
        "conflicts": conflict["conflicts"],
        "confidence_factors": confidence["factors"],

        # Complete eligibility information
        "eligibility_check": eligibility_check,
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
                "missing_count": len(unique_missing),
                "eligibility_status": eligibility_status,
                "days_elapsed": eligibility_check.get("days_elapsed"),
            }
        )
    }


# ============================================================
# 8. SAVE AUDIT JSON
# ============================================================

def save_audit(state: RefundState):

    logger = AuditLogger()

    path = logger.save_trace(
        decision_id=(
            state.get("audit_file_id")
            or state["decision"]["decision_id"]
        ),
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


# ============================================================
# BUILD LANGGRAPH WORKFLOW
# ============================================================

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


# ============================================================
# LOCAL WORKFLOW TEST
# ============================================================

if __name__ == "__main__":

    sample_request = {
        "customer_id": "CUST-1001",
        "order_id": "ORD-501",
        "amount": 10000,
        "reason": "Product received in damaged condition",

        # Add dates to test eligibility.
        # Remove either date to test NOT_CHECKED.
        "delivery_date": "2026-11-25",
        "refund_request_date": "2026-11-29",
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
