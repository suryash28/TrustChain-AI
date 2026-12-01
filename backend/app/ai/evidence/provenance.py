import hashlib
import json
import uuid

from datetime import datetime, timezone
from typing import Any


def calculate_content_hash(content: str) -> str:
    """Generate SHA-256 hash for evidence content."""
    return hashlib.sha256(
        content.encode("utf-8")
    ).hexdigest()


def create_evidence_record(
    content: str,
    source: str,
    source_type: str,
    evidence_role: str,
    page: int | None = None,
    chunk_id: str | None = None,
    similarity_score: float | None = None,
    metadata: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """
    Create a provenance record for a piece of evidence.

    evidence_role examples:
    - policy_reference
    - customer_claim
    - delivery_record
    - product_photo
    """

    if not content or not content.strip():
        raise ValueError("Evidence content cannot be empty.")

    if not source or not source.strip():
        raise ValueError("Evidence source is required.")

    if not evidence_role or not evidence_role.strip():
        raise ValueError("Evidence role is required.")

    record = {
        "evidence_id": str(uuid.uuid4()),
        "content": content.strip(),
        "source": source,
        "source_type": source_type,
        "evidence_role": evidence_role,
        "page": page,
        "chunk_id": chunk_id,
        "similarity_score": similarity_score,
        "content_hash": calculate_content_hash(content.strip()),
        "recorded_at": datetime.now(timezone.utc).isoformat(),
        "metadata": metadata or {},
    }

    return record


def validate_evidence_integrity(record: dict[str, Any]) -> bool:
    """
    Check whether evidence content matches its stored SHA-256 hash.
    """

    content = record.get("content", "")
    stored_hash = record.get("content_hash", "")

    if not content or not stored_hash:
        return False

    calculated_hash = calculate_content_hash(content)

    return calculated_hash == stored_hash


def export_evidence_records(
    records: list[dict[str, Any]],
    output_path: str,
) -> None:
    """Export evidence provenance records to JSON."""

    with open(output_path, "w", encoding="utf-8") as file:
        json.dump(
            records,
            file,
            indent=4,
            ensure_ascii=False,
        )


if __name__ == "__main__":

    sample_content = (
        "Customers receiving damaged products may request a refund "
        "by providing clear photographs."
    )

    evidence = create_evidence_record(
        content=sample_content,
        source="refund_policy.txt",
        source_type="text",
        evidence_role="policy_reference",
        chunk_id="refund_policy.txt_0",
        similarity_score=0.5771,
    )

    print("\n========== EVIDENCE PROVENANCE ==========")
    print(json.dumps(evidence, indent=4))

    is_valid = validate_evidence_integrity(evidence)

    print("\nIntegrity verification:", is_valid)