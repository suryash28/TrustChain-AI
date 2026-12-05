
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.decision import Decision
from app.models.feedback import Feedback

router = APIRouter(
    prefix="/api/feedback",
    tags=["Feedback"],
)


class FeedbackCreate(BaseModel):
    decision_id: str = Field(min_length=1)
    actual_outcome: str
    is_ai_correct: bool
    reason: str = Field(min_length=5)
    reviewer: str | None = None


@router.post("/")
def create_feedback(
    payload: FeedbackCreate,
    db: Session = Depends(get_db),
):
    valid_outcomes = {"APPROVED", "REJECTED"}

    if payload.actual_outcome not in valid_outcomes:
        raise HTTPException(
            status_code=400,
            detail="actual_outcome must be APPROVED or REJECTED",
        )

    decision = (
        db.query(Decision)
        .filter(Decision.decision_id == payload.decision_id)
        .first()
    )

    if not decision:
        raise HTTPException(
            status_code=404,
            detail="Decision not found",
        )

    feedback = Feedback(
        decision_id=decision.id,
        actual_outcome=payload.actual_outcome,
        is_ai_correct=payload.is_ai_correct,
        reason=payload.reason,
        reviewer=payload.reviewer,
    )

    db.add(feedback)
    db.commit()
    db.refresh(feedback)

    return {
        "message": "Feedback saved successfully",
        "feedback_id": feedback.id,
        "decision_id": decision.decision_id,
        "actual_outcome": feedback.actual_outcome,
        "is_ai_correct": feedback.is_ai_correct,
        "created_at": feedback.created_at,
    }

@router.get("/analytics/summary")
def get_feedback_analytics(
    db: Session = Depends(get_db),
):
    records = (
        db.query(Feedback)
        .order_by(
            Feedback.created_at.desc(),
            Feedback.id.desc(),
        )
        .all()
    )

    # Keep only the latest feedback for each decision
    latest_by_decision = {}

    for item in records:
        if item.decision_id not in latest_by_decision:
            latest_by_decision[item.decision_id] = item

    reviewed = list(latest_by_decision.values())

    total_reviewed = len(reviewed)
    correct = sum(1 for item in reviewed if item.is_ai_correct)
    incorrect = total_reviewed - correct

    accuracy = (
        round((correct / total_reviewed) * 100, 2)
        if total_reviewed else 0
    )

    approved = sum(
        1 for item in reviewed
        if item.actual_outcome == "APPROVED"
    )

    rejected = sum(
        1 for item in reviewed
        if item.actual_outcome == "REJECTED"
    )

    return {
        "total_feedback_submissions": len(records),
        "reviewed_decisions": total_reviewed,
        "ai_correct": correct,
        "ai_incorrect": incorrect,
        "reviewed_decision_accuracy": accuracy,
        "actual_outcomes": {
            "approved": approved,
            "rejected": rejected,
        },
    }


@router.get("/{decision_id}")
def get_feedback(
    decision_id: str,
    db: Session = Depends(get_db),
):
    decision = (
        db.query(Decision)
        .filter(Decision.decision_id == decision_id)
        .first()
    )

    if not decision:
        raise HTTPException(
            status_code=404,
            detail="Decision not found",
        )

    records = (
        db.query(Feedback)
        .filter(Feedback.decision_id == decision.id)
        .order_by(Feedback.created_at.desc(), Feedback.id.desc())
        .all()
    )

    return {
        "decision_id": decision_id,
        "total_feedback": len(records),
        "feedback": [
            {
                "id": item.id,
                "reviewer": item.reviewer,
                "actual_outcome": item.actual_outcome,
                "is_ai_correct": item.is_ai_correct,
                "reason": item.reason,
                "created_at": item.created_at,
            }
            for item in records
        ],
    }
