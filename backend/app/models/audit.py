from datetime import datetime, timezone

from sqlalchemy import (
    String, Text, DateTime, ForeignKey, JSON
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.db import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(
        primary_key=True, index=True
    )

    decision_id: Mapped[int] = mapped_column(
        ForeignKey("decisions.id", ondelete="CASCADE")
    )

    event_type: Mapped[str] = mapped_column(String(100))

    description: Mapped[str] = mapped_column(Text)

    event_data: Mapped[dict] = mapped_column(
        JSON, default=dict
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    decision = relationship(
        "Decision",
        back_populates="audit_logs"
    )