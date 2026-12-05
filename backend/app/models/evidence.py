from datetime import datetime, timezone

from sqlalchemy import (
    String, Float, Text, DateTime, ForeignKey
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.db import Base


class Evidence(Base):
    __tablename__ = "evidence"

    id: Mapped[int] = mapped_column(
        primary_key=True, index=True
    )

    evidence_id: Mapped[str] = mapped_column(
        String(50), unique=True, index=True
    )

    decision_id: Mapped[int] = mapped_column(
        ForeignKey("decisions.id", ondelete="CASCADE")
    )

    source: Mapped[str] = mapped_column(String(255))

    source_type: Mapped[str] = mapped_column(String(100))

    claim: Mapped[str] = mapped_column(Text)

    reliability: Mapped[float] = mapped_column(
        Float, default=0.5
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    decision = relationship(
        "Decision",
        back_populates="evidence"
    )