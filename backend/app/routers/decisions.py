
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import uuid4

from app.database.db import get_db
from app.models.decision import Decision
from app.models.evidence import Evidence
from app.models.audit import AuditLog
from app.schemas.decision import DecisionCreate, DecisionResponse
from app.ai.agents.refund_workflow import build_refund_workflow


router = APIRouter(
    prefix="/api/decisions",
    tags=["Decisions"]
)

# Compile LangGraph workflow once
refund_workflow = build_refund_workflow()


@router.post("/", response_model=DecisionResponse, status_code=201)
def create_decision(
    request: DecisionCreate,
    db: Session = Depends(get_db)
):
    try:
        # 1. Prepare workflow input
        workflow_input = {
            "request": {
                "customer_id": request.customer_id,
                "order_id": request.order_id,
                "amount": request.amount,
                "reason": request.reason,

                # Pass dates in ISO format
                "delivery_date": (
                    request.delivery_date.isoformat()
                    if request.delivery_date else None
                ),
                "refund_request_date": (
                    request.refund_request_date.isoformat()
                    if request.refund_request_date else None
                ),
            },
            "evidence": [],
            "audit_trace": [],
        }

        # 2. Execute LangGraph
        result = refund_workflow.invoke(workflow_input)
        ai_decision = result["decision"]

        # 3. Create database decision record
        decision = Decision(
            decision_id=ai_decision["decision_id"],
            customer_id=ai_decision["customer_id"],
            order_id=ai_decision["order_id"],
            amount=ai_decision["amount"],
            reason=request.reason,

            delivery_date=request.delivery_date,
            refund_request_date=request.refund_request_date,
            eligibility_check=ai_decision.get("eligibility_check"),

            status=ai_decision["status"],
            confidence=ai_decision["confidence"],
            explanation=ai_decision["explanation"],
            requires_human_review=ai_decision["requires_human_review"],
            conflicts=ai_decision["conflicts"],
            missing_information=ai_decision["missing_information"],
        )

        db.add(decision)
        db.flush()

        # 4. Save policy provenance records
        policy_evidence = result.get("policy_evidence", [])

        for item in policy_evidence:
            evidence_record = Evidence(
                evidence_id=item["evidence_id"],
                decision_id=decision.id,
                source=item["source"],
                source_type=item["source_type"],
                claim=item["content"],
                reliability=0.5,
            )
            db.add(evidence_record)

        # 5. Save workflow audit events
        audit_events = result.get("audit_trace", [])

        for event in audit_events:
            audit_record = AuditLog(
                decision_id=decision.id,
                event_type=event.get("step", "unknown"),
                description=(
                    f"Workflow step '{event.get('step', 'unknown')}' "
                    f"finished with status "
                    f"'{event.get('status', 'unknown')}'"
                ),
                event_data={
                    "event_id": event.get("event_id"),
                    "status": event.get("status"),
                    "details": event.get("details", {}),
                },
            )
            db.add(audit_record)

        # 6. Commit decision, evidence and audit together
        db.commit()
        db.refresh(decision)

        return decision

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"AI decision processing failed: {str(e)}"
        )


@router.get("/", response_model=list[DecisionResponse])
def get_decisions(db: Session = Depends(get_db)):
    return (
        db.query(Decision)
        .order_by(Decision.created_at.desc())
        .all()
    )


@router.get("/{decision_id}", response_model=DecisionResponse)
def get_decision(
    decision_id: str,
    db: Session = Depends(get_db)
):
    decision = db.query(Decision).filter(
        Decision.decision_id == decision_id
    ).first()

    if not decision:
        raise HTTPException(
            status_code=404,
            detail="Decision not found"
        )

    return decision


@router.post(
    "/{decision_id}/re-evaluate",
    response_model=DecisionResponse
)
def reevaluate_decision(
    decision_id: str,
    db: Session = Depends(get_db)
):
    try:
        # 1. Find existing decision
        decision = db.query(Decision).filter(
            Decision.decision_id == decision_id
        ).first()

        if not decision:
            raise HTTPException(
                status_code=404,
                detail="Decision not found"
            )

        # 2. Load customer-uploaded evidence only
        uploaded_records = (
            db.query(Evidence)
            .filter(
                Evidence.decision_id == decision.id,
                Evidence.source_type.like("customer_upload:%")
            )
            .all()
        )

        # 3. Convert database evidence into workflow format
        customer_evidence = []

        for item in uploaded_records:
            role = item.source_type.split(":", 1)[1]

            customer_evidence.append({
                "evidence_id": item.evidence_id,
                "order_id": decision.order_id,
                "evidence_role": role,
                "source": item.source,
                "content": (
                    f"Customer uploaded a file for role '{role}'. "
                    f"Description: {item.claim}. "
                    "The file is stored, but its visual or document "
                    "contents have not yet been independently analyzed."
                ),
                "facts": {},
                "reliability": item.reliability,
            })

        if not customer_evidence:
            raise HTTPException(
                status_code=400,
                detail="No customer-uploaded evidence found for this decision."
            )

        # 4. Prepare workflow input
        workflow_input = {
            "request": {
                "customer_id": decision.customer_id,
                "order_id": decision.order_id,
                "amount": decision.amount,
                "reason": decision.reason,

                # Reuse the original dates
                "delivery_date": (
                    decision.delivery_date.isoformat()
                    if decision.delivery_date else None
                ),
                "refund_request_date": (
                    decision.refund_request_date.isoformat()
                    if decision.refund_request_date else None
                ),
            },
            "evidence": customer_evidence,
            "audit_trace": [],
            "existing_decision_id": decision.decision_id,
            "audit_file_id": (
                f"{decision.decision_id}-reevaluation-{uuid4().hex[:8]}"
            ),
        }

        # 5. Execute LangGraph workflow
        result = refund_workflow.invoke(workflow_input)
        ai_decision = result["decision"]

        # 6. Update existing decision
        decision.status = ai_decision["status"]
        decision.confidence = ai_decision["confidence"]
        decision.explanation = ai_decision["explanation"]
        decision.requires_human_review = (
            ai_decision["requires_human_review"]
        )
        decision.conflicts = ai_decision["conflicts"]
        decision.missing_information = (
            ai_decision["missing_information"]
        )
        decision.eligibility_check = (
            ai_decision.get("eligibility_check")
        )

        # 7. Append audit events; preserve previous history
        for event in result.get("audit_trace", []):
            db.add(
                AuditLog(
                    decision_id=decision.id,
                    event_type=f"reevaluation_{event.get('step', 'unknown')}",
                    description=(
                        f"Re-evaluation step "
                        f"'{event.get('step', 'unknown')}' completed."
                    ),
                    event_data={
                        "event_id": event.get("event_id"),
                        "status": event.get("status"),
                        "details": event.get("details", {}),
                    },
                )
            )

        # 8. Commit updated decision and audit history
        db.commit()
        db.refresh(decision)

        return decision

    except HTTPException:
        db.rollback()
        raise

    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Decision re-evaluation failed: {str(exc)}"
        )
