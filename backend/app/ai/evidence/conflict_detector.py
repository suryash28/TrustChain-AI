from datetime import datetime
from typing import Any


class ConflictDetector:
    """
    Detects material disagreements between structured evidence.

    Important:
    A delivery status of 'delivered' does not prove that
    the customer personally received the package.
    Such cases are flagged for investigation, not treated
    as automatic proof of fraud or ineligibility.
    """

    def __init__(self):
        self.conflicts = []

    @staticmethod
    def _normalize(value: Any) -> str:
        if value is None:
            return ""
        return str(value).strip().lower()

    @staticmethod
    def _same_order(first: dict, second: dict) -> bool:
        return (
            first.get("order_id")
            and second.get("order_id")
            and str(first["order_id"]).strip()
            == str(second["order_id"]).strip()
        )

    def detect_status_conflict(self, evidence: list[dict]) -> list[dict]:
        """
        Compare customer-reported receipt status with
        delivery-record status for the same order.
        """

        findings = []

        customer_claims = [
            item for item in evidence
            if item.get("evidence_role") == "customer_claim"
        ]

        delivery_records = [
            item for item in evidence
            if item.get("evidence_role") == "delivery_record"
        ]

        for claim in customer_claims:
            for delivery in delivery_records:

                if not self._same_order(claim, delivery):
                    continue

                customer_status = self._normalize(
                    claim.get("facts", {}).get("receipt_status")
                )

                delivery_status = self._normalize(
                    delivery.get("facts", {}).get("delivery_status")
                )

                if (
                    customer_status in {"not_received", "not_delivered"}
                    and delivery_status == "delivered"
                ):
                    findings.append({
                        "conflict_type": "delivery_status_discrepancy",
                        "severity": "high",
                        "order_id": claim.get("order_id"),
                        "description": (
                            "Customer reports non-receipt, while the "
                            "delivery record marks the order as delivered."
                        ),
                        "customer_evidence_id": claim.get("evidence_id"),
                        "delivery_evidence_id": delivery.get("evidence_id"),
                        "recommended_action": "MANUAL_REVIEW",
                        "resolution_note": (
                            "Delivery status alone does not establish "
                            "that the customer personally received the order."
                        )
                    })

        return findings

    def detect_timestamp_conflict(self, evidence: list[dict]) -> list[dict]:
        """
        Detect impossible or inconsistent event ordering.

        Example: delivery timestamp earlier than dispatch timestamp.
        """

        findings = []

        for item in evidence:
            facts = item.get("facts", {})

            dispatched_at = facts.get("dispatched_at")
            delivered_at = facts.get("delivered_at")

            if not dispatched_at or not delivered_at:
                continue

            try:
                dispatch_time = datetime.fromisoformat(
                    dispatched_at.replace("Z", "+00:00")
                )
                delivery_time = datetime.fromisoformat(
                    delivered_at.replace("Z", "+00:00")
                )
            except (ValueError, TypeError):
                findings.append({
                    "conflict_type": "invalid_timestamp",
                    "severity": "medium",
                    "order_id": item.get("order_id"),
                    "description": "Evidence contains an invalid timestamp.",
                    "evidence_id": item.get("evidence_id"),
                    "recommended_action": "MANUAL_REVIEW"
                })
                continue

            if delivery_time < dispatch_time:
                findings.append({
                    "conflict_type": "timestamp_sequence_conflict",
                    "severity": "high",
                    "order_id": item.get("order_id"),
                    "description": (
                        "Delivery timestamp occurs before dispatch timestamp."
                    ),
                    "evidence_id": item.get("evidence_id"),
                    "recommended_action": "MANUAL_REVIEW"
                })

        return findings

    def detect(self, evidence: list[dict]) -> dict:
        """
        Run all available conflict checks.
        """

        conflicts = []

        conflicts.extend(
            self.detect_status_conflict(evidence)
        )

        conflicts.extend(
            self.detect_timestamp_conflict(evidence)
        )

        return {
            "has_conflicts": len(conflicts) > 0,
            "conflict_count": len(conflicts),
            "conflicts": conflicts,
            "recommended_action": (
                "MANUAL_REVIEW" if conflicts else "CONTINUE_EVALUATION"
            )
        }


if __name__ == "__main__":

    sample_evidence = [
        {
            "evidence_id": "EV-CUSTOMER-001",
            "order_id": "ORD-501",
            "evidence_role": "customer_claim",
            "source": "customer_statement",
            "facts": {
                "receipt_status": "not_received"
            }
        },
        {
            "evidence_id": "EV-DELIVERY-001",
            "order_id": "ORD-501",
            "evidence_role": "delivery_record",
            "source": "delivery_system",
            "facts": {
                "delivery_status": "delivered",
                "dispatched_at": "2026-11-28T10:00:00+00:00",
                "delivered_at": "2026-11-28T15:00:00+00:00"
            }
        }
    ]

    detector = ConflictDetector()

    result = detector.detect(sample_evidence)

    import json

    print("\n========== CONFLICT DETECTION ==========")
    print(json.dumps(result, indent=4))