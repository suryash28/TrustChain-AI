import json
import uuid

from pathlib import Path
from datetime import datetime, timezone
from typing import Any


PROJECT_ROOT = Path(__file__).resolve().parents[4]
AUDIT_DIR = PROJECT_ROOT / "data" / "audit"


class AuditLogger:

    def __init__(self):
        AUDIT_DIR.mkdir(parents=True, exist_ok=True)

    @staticmethod
    def create_event(
        step: str,
        status: str,
        details: dict[str, Any] | None = None,
    ) -> dict[str, Any]:

        return {
            "event_id": str(uuid.uuid4()),
            "step": step,
            "status": status,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "details": details or {},
        }

    def save_trace(
        self,
        decision_id: str,
        events: list[dict[str, Any]],
        final_decision: dict[str, Any],
    ) -> str:

        trace = {
            "decision_id": decision_id,
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "events": events,
            "final_decision": final_decision,
        }

        output_path = AUDIT_DIR / f"{decision_id}.json"

        with open(output_path, "w", encoding="utf-8") as file:
            json.dump(
                trace,
                file,
                indent=4,
                ensure_ascii=False,
            )

        return str(output_path)