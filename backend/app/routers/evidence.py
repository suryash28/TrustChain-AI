
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4
import hashlib

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.decision import Decision
from app.models.evidence import Evidence
from app.models.audit import AuditLog


router = APIRouter(
    prefix="/api/decisions",
    tags=["Customer Evidence"]
)

PROJECT_ROOT = Path(__file__).resolve().parents[3]
UPLOAD_DIR = PROJECT_ROOT / "uploads" / "evidence"

MAX_FILE_SIZE = 10 * 1024 * 1024

ALLOWED_TYPES = {
    ".jpg": {"image/jpeg"},
    ".jpeg": {"image/jpeg"},
    ".png": {"image/png"},
    ".pdf": {"application/pdf"},
}

ALLOWED_ROLES = {
    "customer_claim",
    "product_photo",
    "packaging_photo",
    "order_record",
    "delivery_record",
    "other",
}

def validate_file_signature(extension: str, content: bytes) -> bool:
    """Check file signatures instead of trusting the extension alone."""

    if extension in {".jpg", ".jpeg"}:
        return content.startswith(b"\xff\xd8\xff")

    if extension == ".png":
        return content.startswith(b"\x89PNG\r\n\x1a\n")

    if extension == ".pdf":
        return content.startswith(b"%PDF-")

    return False


@router.post("/{decision_id}/evidence", status_code=201)
async def upload_decision_evidence(
    decision_id: str,
    file: UploadFile = File(...),
    evidence_role: str = Form(...),
    description: str = Form(""),
    db: Session = Depends(get_db),
):
    saved_path = None

    try:
        # 1. Verify the decision exists
        decision = db.query(Decision).filter(
            Decision.decision_id == decision_id
        ).first()

        if not decision:
            raise HTTPException(
                status_code=404,
                detail="Decision not found"
            )

        # 2. Validate evidence role
        evidence_role = evidence_role.strip().lower()

        if evidence_role not in ALLOWED_ROLES:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid evidence role. Allowed: {sorted(ALLOWED_ROLES)}"
            )

        # 3. Validate extension and MIME type
        original_name = Path(file.filename or "").name
        extension = Path(original_name).suffix.lower()

        if extension not in ALLOWED_TYPES:
            raise HTTPException(
                status_code=400,
                detail="Only JPG, JPEG, PNG and PDF files are allowed."
            )

        if (
            file.content_type
            and file.content_type not in ALLOWED_TYPES[extension]
        ):
            raise HTTPException(
                status_code=400,
                detail="File MIME type does not match its extension."
            )

        # 4. Read with a strict size limit
        content = await file.read(MAX_FILE_SIZE + 1)

        if not content:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Maximum upload size is 10 MB."
            )

        # 5. Validate actual file signature
        if not validate_file_signature(extension, content):
            raise HTTPException(
                status_code=400,
                detail="File content does not match the supported file format."
            )

        # 6. Generate unique storage name and SHA-256 hash
        evidence_id = str(uuid4())
        stored_filename = f"{evidence_id}{extension}"

        decision_folder = UPLOAD_DIR / str(decision.id)
        decision_folder.mkdir(parents=True, exist_ok=True)

        saved_path = decision_folder / stored_filename

        relative_path = (
            Path("uploads")
            / "evidence"
            / str(decision.id)
            / stored_filename
        ).as_posix()

        content_hash = hashlib.sha256(content).hexdigest()

        # 7. Save the file
        saved_path.write_bytes(content)

        # 8. Save evidence metadata in the existing Evidence table
        evidence_record = Evidence(
            evidence_id=evidence_id,
            decision_id=decision.id,
            source=relative_path,
            source_type=f"customer_upload:{evidence_role}",
            claim=(
                description.strip()
                or f"Customer uploaded file: {original_name}"
            ),
            reliability=0.5,
        )

        db.add(evidence_record)

        # 9. Save complete upload provenance in the audit log
        audit_record = AuditLog(
            decision_id=decision.id,
            event_type="evidence_uploaded",
            description=f"Customer uploaded evidence: {original_name}",
            event_data={
                "evidence_id": evidence_id,
                "evidence_role": evidence_role,
                "original_filename": original_name,
                "stored_filename": stored_filename,
                "relative_path": relative_path,
                "mime_type": file.content_type,
                "file_size": len(content),
                "sha256": content_hash,
                "integrity_status": "hash_recorded_not_independently_verified",
                "uploaded_at": datetime.now(timezone.utc).isoformat(),
            },
        )

        db.add(audit_record)
        db.commit()

        return {
            "message": "Evidence uploaded successfully.",
            "evidence_id": evidence_id,
            "decision_id": decision_id,
            "evidence_role": evidence_role,
            "filename": original_name,
            "file_size": len(content),
            "sha256": content_hash,
            "integrity_status": "hash_recorded",
            "note": (
                "File stored and provenance recorded. "
                "Content has not yet been independently verified."
            ),
        }

    except HTTPException:
        db.rollback()

        if saved_path and saved_path.exists():
            saved_path.unlink()

        raise

    except Exception as exc:
        db.rollback()

        if saved_path and saved_path.exists():
            saved_path.unlink()

        raise HTTPException(
            status_code=500,
            detail=f"Evidence upload failed: {str(exc)}"
        )

    finally:
        await file.close()



@router.get("/{decision_id}/evidence")
def get_decision_evidence(
    decision_id: str,
    db: Session = Depends(get_db)
):
    decision = db.query(Decision).filter(
        Decision.decision_id == decision_id
    ).first()

    if not decision:
        raise HTTPException(
            status_code=404,
            detail="Decision not found"
        )

    evidence_records = (
        db.query(Evidence)
        .filter(Evidence.decision_id == decision.id)
        .order_by(Evidence.created_at.asc())
        .all()
    )

    audit_records = (
        db.query(AuditLog)
        .filter(AuditLog.decision_id == decision.id)
        .order_by(AuditLog.created_at.asc())
        .all()
    )

    return {
        "decision": {
            "decision_id": decision.decision_id,
            "customer_id": decision.customer_id,
            "order_id": decision.order_id,
            "amount": decision.amount,
            "reason": decision.reason,
            "status": decision.status,
            "confidence": decision.confidence,
            "explanation": decision.explanation,
            "created_at": (
                decision.created_at.isoformat()
                if decision.created_at else None
            ),
        },
        "evidence": [
            {
                "evidence_id": item.evidence_id,
                "source": item.source,
                "source_type": item.source_type,
                "claim": item.claim,
                "reliability": item.reliability,
                "created_at": (
                    item.created_at.isoformat()
                    if item.created_at else None
                ),
            }
            for item in evidence_records
        ],
        "audit_logs": [
            {
                "id": item.id,
                "event_type": item.event_type,
                "description": item.description,
                "event_data": item.event_data or {},
                "created_at": (
                    item.created_at.isoformat()
                    if item.created_at else None
                ),
            }
            for item in audit_records
        ],
    }
