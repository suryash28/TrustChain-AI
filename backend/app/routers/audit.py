
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.decision import Decision
from app.models.audit import AuditLog

router = APIRouter(
    prefix="/api/audit",
    tags=["Audit Trail"]
)


@router.get("/decisions")
def get_audit_decisions(db: Session = Depends(get_db)):
    decisions = (
        db.query(Decision)
        .order_by(Decision.created_at.desc())
        .all()
    )

    return [
        {
            "decision_id": item.decision_id,
            "order_id": item.order_id,
            "customer_id": item.customer_id,
            "status": item.status,
            "created_at": item.created_at,
        }
        for item in decisions
    ]


@router.get("/{decision_id}")
def get_decision_audit(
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

    events = (
        db.query(AuditLog)
        .filter(AuditLog.decision_id == decision.id)
        .order_by(AuditLog.created_at.asc(), AuditLog.id.asc())
        .all()
    )

    return {
        "decision_id": decision.decision_id,
        "order_id": decision.order_id,
        "decision_status": decision.status,
        "total_events": len(events),
        "events": [
            {
                "id": event.id,
                "event_type": event.event_type,
                "description": event.description,
                "event_data": event.event_data or {},
                "created_at": event.created_at,
            }
            for event in events
        ]
    }
