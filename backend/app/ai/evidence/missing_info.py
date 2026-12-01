from typing import Any


class MissingInformationDetector:
    """
    Identifies information required for refund evaluation
    based on the sample refund policy.
    """

    BASE_REQUIRED_FIELDS = [
        "customer_id",
        "order_id",
        "amount",
        "reason",
    ]

    def detect(
        self,
        request: dict[str, Any],
        evidence: list[dict[str, Any]] | None = None,
    ) -> dict[str, Any]:

        evidence = evidence or []
        missing_information = []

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

        reason = str(request.get("reason", "")).lower()

        # 2. Identify evidence roles already provided
        available_roles = {
            item.get("evidence_role")
            for item in evidence
        }

        # 3. Damaged product requirements
        if "damaged" in reason or "damage" in reason:

            if "product_photo" not in available_roles:
                missing_information.append({
                    "field": "damage_photos",
                    "description": (
                        "Clear photographs of the damaged product "
                        "and packaging are required."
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

        # 6. Determine next action
        if missing_information:
            recommended_action = "REQUEST_MORE_INFORMATION"
        else:
            recommended_action = "CONTINUE_EVALUATION"

        return {
            "has_missing_information": len(missing_information) > 0,
            "missing_count": len(missing_information),
            "missing_information": missing_information,
            "recommended_action": recommended_action,
        }


if __name__ == "__main__":

    sample_request = {
        "customer_id": "CUST-1001",
        "order_id": "ORD-501",
        "amount": 10000,
        "reason": "Product received in damaged condition",
    }

    sample_evidence = []

    detector = MissingInformationDetector()

    result = detector.detect(
        request=sample_request,
        evidence=sample_evidence,
    )

    import json

    print("\n========== MISSING INFORMATION ==========")
    print(json.dumps(result, indent=4))