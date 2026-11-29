import os
import sqlite3
from datetime import datetime, timezone

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "prediction_history.db")


def get_connection():
    """Returns a SQLite connection with row factory enabled."""
    conn = sqlite3.connect(DB_PATH, timeout=30.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Initializes the prediction_history table and index if they do not exist."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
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
        cursor.execute(
            """
            CREATE INDEX IF NOT EXISTS idx_history_timestamp 
            ON prediction_history (prediction_timestamp DESC);
            """
        )
        conn.commit()


def _format_row(row):
    """Formats a SQLite row into a clean dictionary contract."""
    if not row:
        return None
    return {
        "id": row["id"],
        "referenceId": row["reference_id"] or f"PAT-{row['id']:05d}",
        "predictionTimestamp": row["prediction_timestamp"],
        "predictedStay": row["predicted_stay_category"],
        "status": row["prediction_status"] or "success",
        "createdAt": row["created_at"],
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


def save_prediction(input_data, predicted_stay, reference_id=None, timestamp=None, status="success"):
    """
    Saves an individual successful prediction into SQLite.
    Returns the newly created record ID.
    """
    if not timestamp:
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    # Safe extraction of all 11 fields
    h_code = int(input_data.get("hospitalCode") or 0)
    dept = str(input_data.get("department") or "").strip()
    ward = str(input_data.get("wardType") or "").strip()
    adm_type = str(input_data.get("admissionType") or "").strip()
    sev = str(input_data.get("severity") or "").strip()
    age = str(input_data.get("ageGroup") or "").strip()
    bed = float(input_data.get("bedGrade") or 0.0)
    rooms = int(input_data.get("availableRooms") or 0)
    visitors = int(input_data.get("visitors") or 0)
    city_pat = float(input_data.get("cityCodePatient") or 0.0)
    deposit = float(input_data.get("admissionDeposit") or 0.0)

    ref = reference_id or input_data.get("referenceId") or input_data.get("rowId")

    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO prediction_history (
                reference_id, prediction_timestamp, predicted_stay_category,
                hospital_code, department, ward_type, admission_type,
                severity_of_illness, age_group, bed_grade, available_extra_rooms,
                visitors_with_patient, city_code_patient, admission_deposit,
                prediction_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
            """,
            (
                ref,
                timestamp,
                predicted_stay,
                h_code,
                dept,
                ward,
                adm_type,
                sev,
                age,
                bed,
                rooms,
                visitors,
                city_pat,
                deposit,
                status,
            ),
        )
        conn.commit()
        last_id = cursor.lastrowid
        # If no ref was given, assign clean patient ID
        if not ref:
            cursor.execute(
                "UPDATE prediction_history SET reference_id = ? WHERE id = ?",
                (f"PAT-{last_id:05d}", last_id),
            )
            conn.commit()
        return last_id


def save_bulk_predictions(success_records):
    """
    Batch inserts multiple successful predictions into SQLite.
    success_records is a list of tuples: (input_data, predicted_stay, reference_id, timestamp)
    """
    if not success_records:
        return 0

    rows_to_insert = []
    now_default = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    for raw, stay, ref, ts in success_records:
        timestamp = ts or now_default
        h_code = int(raw.get("hospitalCode") or 0)
        dept = str(raw.get("department") or "").strip()
        ward = str(raw.get("wardType") or "").strip()
        adm_type = str(raw.get("admissionType") or "").strip()
        sev = str(raw.get("severity") or "").strip()
        age = str(raw.get("ageGroup") or "").strip()
        bed = float(raw.get("bedGrade") or 0.0)
        rooms = int(raw.get("availableRooms") or 0)
        visitors = int(raw.get("visitors") or 0)
        city_pat = float(raw.get("cityCodePatient") or 0.0)
        deposit = float(raw.get("admissionDeposit") or 0.0)
        reference = ref or raw.get("referenceId") or raw.get("rowId")

        rows_to_insert.append((
            reference,
            timestamp,
            stay,
            h_code,
            dept,
            ward,
            adm_type,
            sev,
            age,
            bed,
            rooms,
            visitors,
            city_pat,
            deposit,
            "success",
        ))

    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.executemany(
            """
            INSERT INTO prediction_history (
                reference_id, prediction_timestamp, predicted_stay_category,
                hospital_code, department, ward_type, admission_type,
                severity_of_illness, age_group, bed_grade, available_extra_rooms,
                visitors_with_patient, city_code_patient, admission_deposit,
                prediction_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
            """,
            rows_to_insert,
        )
        conn.commit()
        return len(rows_to_insert)


def get_history(limit=500, offset=0):
    """
    Fetches prediction history ordered by newest prediction first.
    Returns a list of dicts.
    """
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT * FROM prediction_history
            WHERE prediction_status = 'success'
            ORDER BY id DESC
            LIMIT ? OFFSET ?;
            """,
            (limit, offset),
        )
        rows = cursor.fetchall()
        return [_format_row(r) for r in rows]


def get_history_summary():
    """
    Returns summary statistics for the history dashboard:
    - totalCount: Total count of successful predictions.
    - latestTimestamp: Prediction timestamp of the latest prediction.
    """
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT COUNT(*) AS total_count, MAX(prediction_timestamp) AS latest_time
            FROM prediction_history
            WHERE prediction_status = 'success';
            """
        )
        row = cursor.fetchone()
        return {
            "totalCount": row["total_count"] if row else 0,
            "latestTimestamp": row["latest_time"] if row and row["latest_time"] else None,
        }


def get_prediction_by_id(pred_id):
    """Fetches a single prediction record by primary key."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT * FROM prediction_history WHERE id = ?;",
            (pred_id,),
        )
        row = cursor.fetchone()
        return _format_row(row) if row else None


# Auto-initialize table schema on import
init_db()
