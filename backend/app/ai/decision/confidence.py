
from typing import Any


class ConfidenceScorer:
    """
    Calculates a transparent, heuristic confidence score.
    This score is NOT a calibrated probability.
    """

    WEIGHTS = {
        "completeness": 0.30,
        "source_reliability": 0.25,
        "policy_match": 0.25,
        "conflict_status": 0.20,
    }

    POLICY_SCORES = {
        "MATCH": 1.0,
        "PARTIAL": 0.65,
        "DOES_NOT_MATCH": 0.0,
        "UNKNOWN": 0.30,
    }

    def calculate(
        self,
        evidence: list[dict[str, Any]],
        policy_evaluation: dict[str, Any],
        missing_result: dict[str, Any],
        conflict_result: dict[str, Any],
    ) -> dict[str, Any]:

        # 1. Evidence completeness
        missing_items = missing_result.get("missing_information", [])
        completeness = max(0.0, 1.0 - (0.25 * len(missing_items)))

        # 2. Source reliability
        reliability_values = [
            float(item["reliability"])
            for item in evidence
            if item.get("reliability") is not None
        ]

        reliability_available = len(reliability_values) > 0

        if reliability_available:
            source_reliability = sum(reliability_values) / len(reliability_values)
        else:
            source_reliability = 0.5  # Neutral placeholder

        # 3. Policy matching
        policy_match = policy_evaluation.get("policy_match", "UNKNOWN")
        policy_score = self.POLICY_SCORES.get(policy_match, 0.30)

        # 4. Conflict status
        has_conflicts = conflict_result.get("has_conflicts", False)
        conflict_score = 0.0 if has_conflicts else 1.0

        # Weighted confidence calculation
        score = (
            completeness * self.WEIGHTS["completeness"]
            + source_reliability * self.WEIGHTS["source_reliability"]
            + policy_score * self.WEIGHTS["policy_match"]
            + conflict_score * self.WEIGHTS["conflict_status"]
        )

        confidence = score * 100

        # Apply conservative score caps
        applied_caps = []

        if missing_items and confidence > 60:
            confidence = 60
            applied_caps.append("Missing information: maximum 60")

        if has_conflicts and confidence > 45:
            confidence = 45
            applied_caps.append("Evidence conflicts: maximum 45")

        if not reliability_available and confidence > 70:
            confidence = 70
            applied_caps.append("Reliability unavailable: maximum 70")

        confidence = round(confidence, 2)

        if confidence >= 80:
            confidence_level = "HIGH"
        elif confidence >= 60:
            confidence_level = "MEDIUM"
        else:
            confidence_level = "LOW"

        return {
            "confidence_score": confidence,
            "score_type": "heuristic_not_calibrated_probability",
            "confidence_level": confidence_level,
            "factors": {
                "completeness": round(completeness, 3),
                "source_reliability": round(source_reliability, 3),
                "policy_match": round(policy_score, 3),
                "conflict_status": round(conflict_score, 3),
            },
            "weights": self.WEIGHTS,
            "reliability_available": reliability_available,
            "applied_caps": applied_caps,
            "explanation": (
                "Confidence is calculated using evidence completeness, "
                "source reliability, policy matching, and conflict status. "
                "It is a heuristic score, not a calibrated probability."
            ),
        }


if __name__ == "__main__":
    scorer = ConfidenceScorer()

    result = scorer.calculate(
        evidence=[],
        policy_evaluation={"policy_match": "PARTIAL"},
        missing_result={
            "missing_information": [
                "damaged product photographs"
            ]
        },
        conflict_result={"has_conflicts": False},
    )

    print("========== CONFIDENCE SCORE ==========")
    print(result)
