import os
import sqlite3
from datetime import datetime

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.environ.get("HISTORY_DB_PATH") or os.path.join(BASE_DIR, "history.db")

INSERT_SQL = """
INSERT INTO prediction_history (
    reference_id, prediction_timestamp, predicted_stay_category,
    hospital_code, department, ward_type, admission_type,
    severity_of_illness, age_group, bed_grade, available_extra_rooms,
    visitors_with_patient, city_code_patient, admission_deposit,
    prediction_status
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
"""


def get_connection():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH, timeout=30.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS prediction_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                reference_id TEXT,
                prediction_timestamp TEXT NOT NULL,
                predicted_stay_category TEXT NOT NULL,
                hospital_code INTEGER,
                department TEXT,
                ward_type TEXT,
                admission_type TEXT,
                severity_of_illness TEXT,
                age_group TEXT,
                bed_grade REAL,
                available_extra_rooms INTEGER,
                visitors_with_patient INTEGER,
                city_code_patient REAL,
                admission_deposit REAL,
                prediction_status TEXT DEFAULT 'success',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            """
        )
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_history_timestamp ON prediction_history (prediction_timestamp DESC);"
        )
        conn.commit()


def _format_row(row):
    if not row:
        return None
    return {
        "id": row["id"],
        "referenceId": row["reference_id"] or f"PAT-{row['id']:05d}",
        "predictionTimestamp": row["prediction_timestamp"],
        "predictedStay": row["predicted_stay_category"],
        "status": row["prediction_status"] or "success",
        "inputs": {
            "hospitalCode": row["hospital_code"],
            "department": row["department"],
            "wardType": row["ward_type"],
            "admissionType": row["admission_type"],
            "severity": row["severity_of_illness"],
            "ageGroup": row["age_group"],
            "bedGrade": row["bed_grade"],
            "availableRooms": row["available_extra_rooms"],
            "visitors": row["visitors_with_patient"],
            "cityCodePatient": row["city_code_patient"],
            "admissionDeposit": row["admission_deposit"],
        },
    }


def _row_tuple(data, stay, ref=None, timestamp=None, status="success"):
    return (
        ref or data.get("referenceId") or data.get("rowId"),
        timestamp or datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        stay,
        int(data.get("hospitalCode") or 0),
        str(data.get("department") or "").strip(),
        str(data.get("wardType") or "").strip(),
        str(data.get("admissionType") or "").strip(),
        str(data.get("severity") or "").strip(),
        str(data.get("ageGroup") or "").strip(),
        float(data.get("bedGrade") or 0.0),
        int(data.get("availableRooms") or 0),
        int(data.get("visitors") or 0),
        float(data.get("cityCodePatient") or 0.0),
        float(data.get("admissionDeposit") or 0.0),
        status,
    )


def save_prediction(input_data, predicted_stay, reference_id=None, timestamp=None):
    row = _row_tuple(input_data, predicted_stay, reference_id, timestamp)
    with get_connection() as conn:
        cursor = conn.execute(INSERT_SQL, row)
        last_id = cursor.lastrowid
        ref = row[0] or f"PAT-{last_id:05d}"
        if not row[0]:
            conn.execute("UPDATE prediction_history SET reference_id = ? WHERE id = ?", (ref, last_id))
        conn.commit()
        return last_id, ref, row[1]


def save_bulk_predictions(records):
    if not records:
        return 0
    rows = [_row_tuple(raw, stay, ref, ts) for raw, stay, ref, ts in records]
    with get_connection() as conn:
        conn.executemany(INSERT_SQL, rows)
        conn.commit()
        return len(rows)


def get_history(limit=1000, offset=0):
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM prediction_history WHERE prediction_status = 'success' ORDER BY id DESC LIMIT ? OFFSET ?;",
            (limit, offset),
        ).fetchall()
        return [_format_row(r) for r in rows]


def get_history_summary():
    with get_connection() as conn:
        row = conn.execute(
            "SELECT COUNT(*) AS total_count, MAX(prediction_timestamp) AS latest_time FROM prediction_history WHERE prediction_status = 'success';"
        ).fetchone()
        return {
            "totalCount": row["total_count"] if row else 0,
            "latestTimestamp": row["latest_time"] if row and row["latest_time"] else None,
        }


def get_prediction_by_id(pred_id):
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM prediction_history WHERE id = ?;", (pred_id,)).fetchone()
        return _format_row(row)


init_db()
