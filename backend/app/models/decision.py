
from datetime import datetime, timezone, date

from sqlalchemy import (
    String, Float, Text, Boolean, DateTime, Date, JSON
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.db import Base


def utc_now():
    return datetime.now(timezone.utc)


class Decision(Base):
    __tablename__ = "decisions"

    id: Mapped[int] = mapped_column(
        primary_key=True, index=True
    )

    decision_id: Mapped[str] = mapped_column(
        String(50), unique=True, index=True
    )

    customer_id: Mapped[str] = mapped_column(String(100))
    order_id: Mapped[str] = mapped_column(String(100))

    amount: Mapped[float] = mapped_column(Float)

    reason: Mapped[str] = mapped_column(Text)

    # Refund eligibility dates
    delivery_date: Mapped[date | None] = mapped_column(
        Date, nullable=True
    )

    refund_request_date: Mapped[date | None] = mapped_column(
        Date, nullable=True
    )

    # Stores the result of the 7-day eligibility check
    eligibility_check: Mapped[dict | None] = mapped_column(
        JSON, nullable=True
    )

    status: Mapped[str] = mapped_column(
        String(50), default="PENDING"
    )

    confidence: Mapped[float] = mapped_column(
        Float, default=0.0
    )

    explanation: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    requires_human_review: Mapped[bool] = mapped_column(
        Boolean, default=False
    )

    conflicts: Mapped[list] = mapped_column(
        JSON, default=list
    )

    missing_information: Mapped[list] = mapped_column(
        JSON, default=list
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now
    )

    evidence = relationship(
        "Evidence",
        back_populates="decision",
        cascade="all, delete-orphan"
    )

    audit_logs = relationship(
        "AuditLog",
        back_populates="decision",
        cascade="all, delete-orphan"
    )
