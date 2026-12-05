
from datetime import date, datetime

from pydantic import (
    BaseModel,
    Field,
    ConfigDict,
    computed_field
)


class DecisionCreate(BaseModel):
    customer_id: str = Field(min_length=1)
    order_id: str = Field(min_length=1)
    amount: float = Field(gt=0)
    reason: str = Field(min_length=5)

    delivery_date: date | None = None
    refund_request_date: date | None = None


class DecisionResponse(BaseModel):
    id: int
    decision_id: str
    customer_id: str
    order_id: str
    amount: float
    reason: str

    # Refund eligibility dates
    delivery_date: date | None = None
    refund_request_date: date | None = None
    eligibility_check: dict | None = None

    status: str
    confidence: float
    explanation: str | None
    requires_human_review: bool

    conflicts: list = Field(default_factory=list)
    missing_information: list = Field(default_factory=list)

    created_at: datetime

    @computed_field
    @property
    def confidence_level(self) -> str:
        if self.confidence >= 80:
            return "HIGH"
        elif self.confidence >= 60:
            return "MEDIUM"
        return "LOW"

    model_config = ConfigDict(from_attributes=True)
