from pydantic import BaseModel, Field, ConfigDict


class DecisionCreate(BaseModel):
    customer_id: str = Field(min_length=1)
    order_id: str = Field(min_length=1)
    amount: float = Field(gt=0)
    reason: str = Field(min_length=5)


class DecisionResponse(BaseModel):
    id: int
    decision_id: str
    customer_id: str
    order_id: str
    amount: float
    reason: str
    status: str
    confidence: float
    explanation: str | None
    requires_human_review: bool

    model_config = ConfigDict(from_attributes=True)