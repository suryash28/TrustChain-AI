
from datetime import date
from typing import Any


class MissingInformationDetector:
    """
    Identifies missing refund information and checks
    the 7-calendar-day refund eligibility condition.
    """

    BASE_REQUIRED_FIELDS = [
        "customer_id",
        "order_id",
        "amount",
        "reason",
    ]

    REFUND_WINDOW_DAYS = 7

    def _parse_date(self, value: Any) -> date | None:
        """Convert a date or ISO date string into a date object."""
        if isinstance(value, date):
            return value

        if isinstance(value, str):
            try:
                return date.fromisoformat(value)
            except ValueError:
                return None

        return None

    def detect(
        self,
        request: dict[str, Any],
        evidence: list[dict[str, Any]] | None = None,
    ) -> dict[str, Any]:

        evidence = evidence or []
        missing_information = []
        eligibility_check = {
            "status": "NOT_CHECKED",
            "delivery_date": request.get("delivery_date"),
            "refund_request_date": request.get("refund_request_date"),
            "days_elapsed": None,
            "allowed_days": self.REFUND_WINDOW_DAYS,
            "message": "Date eligibility could not be checked.",
        }

        # 1. Validate basic refund request fields
        for field in self.BASE_REQUIRED_FIELDS:
            value = request.get(field)

            if value is None or (
                isinstance(value, str) and not value.strip()
            ):
                missing_information.append({
                    "field": field,
                    "description": f"Missing required field: {field}",
                    "category": "request_information",
                })

        # 2. Identify evidence roles already provided
        reason = str(request.get("reason", "")).lower()

        available_roles = {
            item.get("evidence_role")
            for item in evidence
        }

        # 3. Damaged product requirements
        if "damaged" in reason or "damage" in reason:

            if "product_photo" not in available_roles:
                missing_information.append({
                    "field": "product_photo",
                    "description": (
                        "A clear photograph of the damaged product is required."
                    ),
                    "category": "supporting_evidence",
                })

            if "packaging_photo" not in available_roles:
                missing_information.append({
                    "field": "packaging_photo",
                    "description": (
                        "A clear photograph of the product packaging is required."
                    ),
                    "category": "supporting_evidence",
                })

        # 4. Wrong product requirements
        elif "wrong product" in reason or "incorrect product" in reason:

            if "product_photo" not in available_roles:
                missing_information.append({
                    "field": "product_photos",
                    "description": (
                        "Product photographs are required to support "
                        "the wrong-product claim."
                    ),
                    "category": "supporting_evidence",
                })

            if "order_record" not in available_roles:
                missing_information.append({
                    "field": "order_details",
                    "description": (
                        "Order details are required for verification."
                    ),
                    "category": "supporting_evidence",
                })

        # 5. Non-delivery requirements
        elif (
            "not received" in reason
            or "not delivered" in reason
            or "non-delivery" in reason
        ):

            if "delivery_record" not in available_roles:
                missing_information.append({
                    "field": "delivery_record",
                    "description": (
                        "Delivery records are required to investigate "
                        "the non-delivery claim."
                    ),
                    "category": "supporting_evidence",
                })

        # 6. Validate refund eligibility dates
        delivery_date = self._parse_date(
            request.get("delivery_date")
        )
        refund_request_date = self._parse_date(
            request.get("refund_request_date")
        )

        if not request.get("delivery_date"):
            missing_information.append({
                "field": "delivery_date",
                "description": "Product delivery date is required.",
                "category": "policy_information",
            })

        elif delivery_date is None:
            missing_information.append({
                "field": "delivery_date",
                "description": "Delivery date must use YYYY-MM-DD format.",
                "category": "invalid_request_information",
            })

        if not request.get("refund_request_date"):
            missing_information.append({
                "field": "refund_request_date",
                "description": "Refund request filing date is required.",
                "category": "policy_information",
            })

        elif refund_request_date is None:
            missing_information.append({
                "field": "refund_request_date",
                "description": (
                    "Refund request date must use YYYY-MM-DD format."
                ),
                "category": "invalid_request_information",
            })

        # Calculate eligibility only when both dates are valid
        if delivery_date and refund_request_date:

            days_elapsed = (
                refund_request_date - delivery_date
            ).days

            eligibility_check["days_elapsed"] = days_elapsed

            if days_elapsed < 0:
                eligibility_check.update({
                    "status": "INVALID_DATES",
                    "message": (
                        "Refund request date cannot be before "
                        "the product delivery date."
                    ),
                })

                missing_information.append({
                    "field": "refund_request_date",
                    "description": (
                        "Refund request date is earlier than delivery date."
                    ),
                    "category": "invalid_request_information",
                })

            elif days_elapsed <= self.REFUND_WINDOW_DAYS:
                eligibility_check.update({
                    "status": "ELIGIBLE",
                    "message": (
                        "Refund request was filed within the "
                        "7-calendar-day eligibility window."
                    ),
                })

            else:
                eligibility_check.update({
                    "status": "OUTSIDE_REFUND_WINDOW",
                    "message": (
                        "Refund request was filed after the "
                        "7-calendar-day eligibility window."
                    ),
                })

        # 7. Determine next action
        recommended_action = (
            "REQUEST_MORE_INFORMATION"
            if missing_information
            else "CONTINUE_EVALUATION"
        )

        return {
            "has_missing_information": bool(missing_information),
            "missing_count": len(missing_information),
            "missing_information": missing_information,
            "recommended_action": recommended_action,
            "eligibility_check": eligibility_check,
        }
