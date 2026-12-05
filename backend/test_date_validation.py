
from app.ai.evidence.missing_info import MissingInformationDetector


def main():
    detector = MissingInformationDetector()

    base_request = {
        "customer_id": "CUST-1001",
        "order_id": "ORD-501",
        "amount": 10000,
        "reason": "Damaged product received",
    }

    test_cases = [
        {
            "name": "Within 7 days",
            "delivery_date": "2026-11-25",
            "refund_request_date": "2026-11-29",
            "expected": "ELIGIBLE",
        },
        {
            "name": "Exactly 7 days",
            "delivery_date": "2026-11-25",
            "refund_request_date": "2026-12-02",
            "expected": "ELIGIBLE",
        },
        {
            "name": "After 7 days",
            "delivery_date": "2026-11-20",
            "refund_request_date": "2026-11-29",
            "expected": "OUTSIDE_REFUND_WINDOW",
        },
        {
            "name": "Missing dates",
            "delivery_date": None,
            "refund_request_date": None,
            "expected": "NOT_CHECKED",
        },
        {
            "name": "Invalid date order",
            "delivery_date": "2026-11-25",
            "refund_request_date": "2026-11-24",
            "expected": "INVALID_DATES",
        },
    ]

    print("\n========== DATE VALIDATION TESTS ==========")

    passed = 0

    for test in test_cases:
        request = {
            **base_request,
            "delivery_date": test["delivery_date"],
            "refund_request_date": test["refund_request_date"],
        }

        result = detector.detect(request, evidence=[])

        actual = result["eligibility_check"]["status"]
        expected = test["expected"]

        success = actual == expected

        if success:
            passed += 1

        print(f"\nTest: {test['name']}")
        print(f"Expected: {expected}")
        print(f"Actual: {actual}")
        print(f"Days elapsed: {result['eligibility_check']['days_elapsed']}")
        print(f"Missing count: {result['missing_count']}")
        print("Result:", "PASS" if success else "FAIL")

    print("\n========== FINAL SUMMARY ==========")
    print(f"Passed: {passed}/{len(test_cases)}")
    print(f"Failed: {len(test_cases) - passed}/{len(test_cases)}")


if __name__ == "__main__":
    main()
