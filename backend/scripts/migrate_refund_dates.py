
import sqlite3
from pathlib import Path

# Project root: TrustChain_AI/
PROJECT_ROOT = Path(__file__).resolve().parents[2]
DB_PATH = PROJECT_ROOT / "trustchain.db"

if not DB_PATH.exists():
    raise FileNotFoundError(f"Database not found: {DB_PATH}")

connection = sqlite3.connect(DB_PATH)

try:
    cursor = connection.cursor()

    cursor.execute("PRAGMA table_info(decisions)")
    existing_columns = {
        column[1] for column in cursor.fetchall()
    }

    if not existing_columns:
        raise RuntimeError(
            "The decisions table was not found. Migration stopped."
        )

    migrations = {
        "delivery_date": "ALTER TABLE decisions ADD COLUMN delivery_date DATE",
        "refund_request_date": "ALTER TABLE decisions ADD COLUMN refund_request_date DATE",
        "eligibility_check": "ALTER TABLE decisions ADD COLUMN eligibility_check JSON",
    }

    for column_name, sql in migrations.items():
        if column_name not in existing_columns:
            cursor.execute(sql)
            print(f"Added column: {column_name}")
        else:
            print(f"Already exists: {column_name}")

    connection.commit()

    cursor.execute("PRAGMA table_info(decisions)")
    print("\nUpdated decisions table columns:")
    for column in cursor.fetchall():
        print(f"- {column[1]} ({column[2]})")

    print("\nMigration completed successfully.")

except Exception:
    connection.rollback()
    raise

finally:
    connection.close()
