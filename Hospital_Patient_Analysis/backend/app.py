import os
import json
from datetime import datetime
import joblib
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS

try:
    from .analytics import AnalyticsEngine
    from . import history_db
except (ImportError, ValueError):
    from analytics import AnalyticsEngine
    import history_db

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=False)


@app.before_request
def handle_options_preflight():
    if request.method == "OPTIONS":
        res = app.make_default_options_response()
        res.headers["Access-Control-Allow-Origin"] = "*"
        res.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
        res.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization, X-Requested-With"
        return res, 200


@app.after_request
def apply_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization, X-Requested-With"
    return response


# Load artifacts
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "..", "models")

model = joblib.load(os.path.join(MODEL_DIR, "xgboost_model.pkl"))
feature_columns = joblib.load(os.path.join(MODEL_DIR, "feature_columns.pkl"))
label_encoders = joblib.load(os.path.join(MODEL_DIR, "label_encoders.pkl"))

DATA_PATH = os.path.join(BASE_DIR, "..", "data", "processed", "cleaned_train_data.csv")
analytics_engine = None
try:
    if os.path.exists(DATA_PATH):
        analytics_engine = AnalyticsEngine(DATA_PATH)
except Exception as _e:
    print(f"Warning: AnalyticsEngine init: {_e}")

STAY_MAPPING = {
    0: "0-10 Days", 1: "11-20 Days", 2: "21-30 Days", 3: "31-40 Days",
    4: "41-50 Days", 5: "51-60 Days", 6: "61-70 Days", 7: "71-80 Days",
    8: "81-90 Days", 9: "91-100 Days", 10: "More than 100 Days",
}

HOSPITAL_INFO = {
    1: {"type": "d", "city": 10, "region": "Y", "facility": "B"},
    2: {"type": "c", "city": 5, "region": "Z", "facility": "F"},
    3: {"type": "c", "city": 3, "region": "Z", "facility": "A"},
    4: {"type": "a", "city": 4, "region": "X", "facility": "F"},
    5: {"type": "a", "city": 1, "region": "X", "facility": "E"},
    6: {"type": "a", "city": 6, "region": "X", "facility": "F"},
    7: {"type": "a", "city": 4, "region": "X", "facility": "F"},
    8: {"type": "c", "city": 3, "region": "Z", "facility": "F"},
    9: {"type": "d", "city": 5, "region": "Z", "facility": "F"},
    10: {"type": "e", "city": 1, "region": "X", "facility": "E"},
    11: {"type": "b", "city": 2, "region": "Y", "facility": "D"},
    12: {"type": "a", "city": 9, "region": "Y", "facility": "B"},
    13: {"type": "a", "city": 5, "region": "Z", "facility": "F"},
    14: {"type": "a", "city": 1, "region": "X", "facility": "E"},
    15: {"type": "c", "city": 5, "region": "Z", "facility": "F"},
    16: {"type": "c", "city": 3, "region": "Z", "facility": "A"},
    17: {"type": "e", "city": 1, "region": "X", "facility": "E"},
    18: {"type": "d", "city": 13, "region": "Y", "facility": "B"},
    19: {"type": "a", "city": 7, "region": "Y", "facility": "C"},
    20: {"type": "b", "city": 2, "region": "Y", "facility": "D"},
    21: {"type": "c", "city": 3, "region": "Z", "facility": "A"},
    22: {"type": "g", "city": 9, "region": "Y", "facility": "B"},
    23: {"type": "a", "city": 6, "region": "X", "facility": "F"},
    24: {"type": "a", "city": 1, "region": "X", "facility": "E"},
    25: {"type": "e", "city": 1, "region": "X", "facility": "E"},
    26: {"type": "b", "city": 2, "region": "Y", "facility": "D"},
    27: {"type": "a", "city": 7, "region": "Y", "facility": "C"},
    28: {"type": "b", "city": 11, "region": "X", "facility": "F"},
    29: {"type": "a", "city": 4, "region": "X", "facility": "F"},
    30: {"type": "c", "city": 3, "region": "Z", "facility": "A"},
    31: {"type": "c", "city": 3, "region": "Z", "facility": "A"},
    32: {"type": "f", "city": 9, "region": "Y", "facility": "B"},
}

MAX_BATCH_SIZE = 500
REQUIRED_FIELDS = [
    "hospitalCode", "department", "wardType", "admissionType", "severity",
    "ageGroup", "bedGrade", "availableRooms", "visitors", "cityCodePatient", "admissionDeposit",
]


def validate_and_parse_record(data):
    if not isinstance(data, dict):
        return None, "Record must be a JSON object"

    missing = [f for f in REQUIRED_FIELDS if f not in data or data[f] is None or str(data[f]).strip() == ""]
    if missing:
        return None, f"Missing required fields: {', '.join(missing)}"

    try:
        h_code = int(data["hospitalCode"])
        if h_code not in HOSPITAL_INFO:
            return None, f"Invalid hospital code '{h_code}'. Must be between 1 and 32."
        hospital = HOSPITAL_INFO[h_code]

        age_str = str(data["ageGroup"]).strip()
        if age_str not in label_encoders["Age"].classes_:
            return None, f"Invalid age group '{age_str}'."

        sev_str = str(data["severity"]).strip()
        if sev_str not in label_encoders["Severity of Illness"].classes_:
            return None, f"Invalid severity '{sev_str}'."

        return {
            "Hospital_code": h_code,
            "City_Code_Hospital": hospital["city"],
            "Available Extra Rooms in Hospital": int(data["availableRooms"]),
            "Bed Grade": float(data["bedGrade"]),
            "City_Code_Patient": float(data["cityCodePatient"]),
            "Severity of Illness": sev_str,
            "Visitors with Patient": int(data["visitors"]),
            "Age": age_str,
            "Admission_Deposit": float(data["admissionDeposit"]),
            "Hospital_type_code": hospital["type"],
            "Hospital_region_code": hospital["region"],
            "Department": str(data["department"]).strip(),
            "Ward_Type": str(data["wardType"]).strip(),
            "Ward_Facility_Code": hospital["facility"],
            "Type of Admission": str(data["admissionType"]).strip(),
        }, None
    except (ValueError, TypeError) as e:
        return None, f"Invalid numeric or data format: {str(e)}"


def predict_records(records_list):
    results = []
    valid_indices = []
    valid_parsed_rows = []

    for idx, raw in enumerate(records_list):
        ref_id = raw.get("referenceId") or raw.get("rowId") or f"ROW-{idx + 1}"
        parsed, err = validate_and_parse_record(raw)
        if err:
            results.append({
                "recordIndex": idx,
                "referenceId": str(ref_id),
                "status": "error",
                "success": False,
                "error": err,
                "predictedStay": None,
                "predictedClass": None,
                "probability": None,
                "percentage": None,
                "topAlternatives": [],
                "allProbabilities": [],
            })
        else:
            valid_indices.append((idx, str(ref_id)))
            valid_parsed_rows.append(parsed)

    if valid_parsed_rows:
        df = pd.DataFrame(valid_parsed_rows)
        df["Age"] = label_encoders["Age"].transform(df["Age"])
        df["Severity of Illness"] = label_encoders["Severity of Illness"].transform(df["Severity of Illness"])

        cat_cols = ["Hospital_type_code", "Hospital_region_code", "Department", "Ward_Type", "Ward_Facility_Code", "Type of Admission"]
        df = pd.get_dummies(df, columns=cat_cols)
        df = df.reindex(columns=feature_columns, fill_value=0)

        preds = model.predict(df)
        probs = model.predict_proba(df) if hasattr(model, "predict_proba") and hasattr(model, "classes_") else None

        for i, (orig_idx, ref_id) in enumerate(valid_indices):
            pred_class = int(preds[i])
            stay_label = STAY_MAPPING.get(pred_class, f"Class {pred_class}")

            row_probs = []
            if probs is not None:
                for cls_idx, p in zip(model.classes_, probs[i]):
                    c_idx = int(cls_idx)
                    row_probs.append({
                        "classIndex": c_idx,
                        "stayRange": STAY_MAPPING.get(c_idx, f"Class {c_idx}"),
                        "probability": round(float(p), 4),
                        "percentage": round(float(p) * 100, 2),
                    })
                row_probs.sort(key=lambda x: x["probability"], reverse=True)

            results.append({
                "recordIndex": orig_idx,
                "referenceId": ref_id,
                "status": "success",
                "success": True,
                "predictedStay": stay_label,
                "predictedClass": pred_class,
                "probability": row_probs[0]["probability"] if row_probs else None,
                "percentage": row_probs[0]["percentage"] if row_probs else None,
                "topAlternatives": [alt for alt in row_probs if alt["classIndex"] != pred_class][:2],
                "allProbabilities": row_probs,
                "error": None,
            })

    results.sort(key=lambda r: r["recordIndex"])
    return results


# ── Prediction Endpoints ─────────────────────────────────

@app.route("/predict", methods=["POST", "OPTIONS"])
def predict():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"success": False, "error": "No input data provided."}), 400

        results = predict_records([data])
        res = results[0]
        if not res["success"]:
            return jsonify({"success": False, "error": res["error"]}), 400

        # Automatically save to persistent SQLite prediction history
        pred_id = None
        ref_id = data.get("referenceId")
        ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        try:
            pred_id = history_db.save_prediction(
                input_data=data,
                predicted_stay=res["predictedStay"],
                reference_id=ref_id,
                timestamp=ts,
            )
            saved_rec = history_db.get_prediction_by_id(pred_id)
            if saved_rec:
                ref_id = saved_rec["referenceId"]
                ts = saved_rec["predictionTimestamp"]
        except Exception as db_err:
            print(f"Warning: Failed to save prediction history: {db_err}")

        return jsonify({
            "success": True,
            "predictionId": pred_id,
            "referenceId": ref_id,
            "predictionTimestamp": ts,
            "predictedStay": res["predictedStay"],
            "predictedClass": res["predictedClass"],
            "probabilities": res["allProbabilities"],
            "topAlternatives": res["topAlternatives"],
        })
    except Exception as error:
        return jsonify({"success": False, "error": str(error)}), 500


@app.route("/predict/batch", methods=["POST", "OPTIONS"])
def predict_batch():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"success": False, "error": "No JSON payload received."}), 400

        records = data.get("records") if isinstance(data, dict) and "records" in data else data
        if not isinstance(records, list) or len(records) == 0:
            return jsonify({"success": False, "error": "Records payload must be a non-empty list."}), 400

        if len(records) > MAX_BATCH_SIZE:
            return jsonify({"success": False, "error": f"Batch size exceeds maximum limit of {MAX_BATCH_SIZE} records."}), 400

        results = predict_records(records)
        successful_count = sum(1 for r in results if r["success"])

        # Automatically save successful bulk records into SQLite history
        try:
            bulk_saves = []
            now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            for idx, raw in enumerate(records):
                res_item = results[idx]
                if res_item.get("success"):
                    ref = res_item.get("referenceId") or raw.get("referenceId") or raw.get("rowId") or f"BULK-{idx + 1}"
                    bulk_saves.append((raw, res_item["predictedStay"], ref, now_str))

            if bulk_saves:
                history_db.save_bulk_predictions(bulk_saves)
        except Exception as db_err:
            print(f"Warning: Failed to save batch prediction history: {db_err}")

        return jsonify({
            "success": True,
            "totalRecords": len(records),
            "successfulRecords": successful_count,
            "failedRecords": len(records) - successful_count,
            "results": results,
        })
    except Exception as error:
        return jsonify({"success": False, "error": str(error)}), 500


# ── Prediction History Endpoints ─────────────────────────

@app.route("/history", methods=["GET", "OPTIONS"])
def get_prediction_history():
    try:
        limit = int(request.args.get("limit", 1000))
        offset = int(request.args.get("offset", 0))
        history_items = history_db.get_history(limit=limit, offset=offset)
        summary = history_db.get_history_summary()
        return jsonify({
            "success": True,
            "total": summary["totalCount"],
            "latestTimestamp": summary["latestTimestamp"],
            "history": history_items,
        })
    except Exception as error:
        return jsonify({"success": False, "error": str(error)}), 500


@app.route("/history/<int:pred_id>", methods=["GET", "OPTIONS"])
def get_prediction_detail(pred_id):
    try:
        record = history_db.get_prediction_by_id(pred_id)
        if not record:
            return jsonify({"success": False, "error": f"Prediction record #{pred_id} not found."}), 404
        return jsonify({"success": True, "prediction": record})
    except Exception as error:
        return jsonify({"success": False, "error": str(error)}), 500


@app.route("/history", methods=["POST", "OPTIONS"])
def create_prediction_history_entry():
    try:
        payload = request.get_json() or {}
        input_data = payload.get("inputs") or payload
        stay = payload.get("predictedStay")
        if not stay:
            return jsonify({"success": False, "error": "predictedStay is required."}), 400

        pred_id = history_db.save_prediction(
            input_data=input_data,
            predicted_stay=stay,
            reference_id=payload.get("referenceId"),
            timestamp=payload.get("predictionTimestamp"),
        )
        record = history_db.get_prediction_by_id(pred_id)
        return jsonify({"success": True, "prediction": record}), 201
    except Exception as error:
        return jsonify({"success": False, "error": str(error)}), 500


# ── Analytics Endpoints ──────────────────────────────────

def _analytics_sub_query(key_name):
    try:
        if not analytics_engine:
            return jsonify({"success": False, "error": "Analytics engine not available."}), 503
        results = analytics_engine.query(dict(request.args))
        return jsonify({
            "success": True,
            key_name: results.get(key_name, []),
            "totalRecords": results.get("kpis", {}).get("totalRecords", 0),
        })
    except Exception as error:
        return jsonify({"success": False, "error": str(error)}), 500


@app.route("/analytics/query", methods=["POST", "OPTIONS"])
def analytics_query():
    try:
        if not analytics_engine:
            return jsonify({"success": False, "error": "Analytics engine not available."}), 503
        return jsonify(analytics_engine.query(request.get_json() or {}))
    except Exception as error:
        return jsonify({"success": False, "error": str(error)}), 500


@app.route("/analytics/overview", methods=["GET", "OPTIONS"])
def analytics_overview():
    try:
        if not analytics_engine:
            return jsonify({"success": False, "error": "Analytics engine not available."}), 503
        filters = {k: request.args.get(k) for k in ["hospitalCode", "department", "severity", "ageGroup", "admissionType", "wardType", "stayCategory"]}
        return jsonify(analytics_engine.query(filters))
    except Exception as error:
        return jsonify({"success": False, "error": str(error)}), 500


@app.route("/analytics/stay-distribution", methods=["GET", "OPTIONS"])
def analytics_stay_dist():
    return _analytics_sub_query("stayDistribution")


@app.route("/analytics/department", methods=["GET", "OPTIONS"])
def analytics_dept():
    return _analytics_sub_query("departmentAnalysis")


@app.route("/analytics/hospital", methods=["GET", "OPTIONS"])
def analytics_hospital():
    return _analytics_sub_query("hospitalAnalysis")


@app.route("/analytics/severity", methods=["GET", "OPTIONS"])
def analytics_severity():
    return _analytics_sub_query("severityAnalysis")


@app.route("/analytics/age-group", methods=["GET", "OPTIONS"])
def analytics_age():
    return _analytics_sub_query("ageGroupAnalysis")


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
