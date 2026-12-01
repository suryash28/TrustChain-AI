
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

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
            status=ai_decision["status"],
            confidence=ai_decision["confidence"],
            explanation=ai_decision["explanation"],
            requires_human_review=ai_decision["requires_human_review"],
            conflicts=ai_decision["conflicts"],
            missing_information=ai_decision["missing_information"],
        )

        db.add(decision)

        # Generate database ID before inserting related records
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
