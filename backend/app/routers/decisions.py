from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.decision import Decision
from app.schemas.decision import (
    DecisionCreate,
    DecisionResponse
)

router = APIRouter(
    prefix="/api/decisions",
    tags=["Decisions"]
)


@router.post("/", response_model=DecisionResponse, status_code=201)
def create_decision(
    request: DecisionCreate,
    db: Session = Depends(get_db)
):
    decision = Decision(
        decision_id=f"TC-{uuid4().hex[:8].upper()}",
        customer_id=request.customer_id,
        order_id=request.order_id,
        amount=request.amount,
        reason=request.reason,
        status="PENDING",
        confidence=0.0,
        requires_human_review=False
    )

    db.add(decision)
    db.commit()
    db.refresh(decision)

    return decision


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