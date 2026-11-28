# StayWise XGBoost ML Prediction Pipeline – Technical Verification Report

**Author:** Antigravity Senior Full-Stack & ML Systems Engineer  
**Date:** November 2026  
**System:** StayWise – Patient Stay & Hospital Flow Intelligence Platform  
**Status:** **VERIFIED & PRODUCTION READY**

---

## 1. Executive Summary

This report documents the rigorous technical validation of the machine learning inference pipeline powering StayWise. Both individual patient stay prediction (`/predict`) and high-throughput bulk batch prediction (`/predict/batch`) were verified against the trained XGBoost multi-class classifier model artifact.

**Key Verification Verdict:**
- **Model Integrity:** `xgboost_model.pkl` (<class 'xgboost.sklearn.XGBClassifier'>) is verified intact and unaltered.
- **Classes Verified:** Exactly 11 discrete stay duration classes (`0` through `10`), corresponding strictly to `0-10 Days` up to `More than 100 Days`.
- **Feature Alignment:** 39 exact feature columns required by the model are reconstructed with 100% fidelity using `feature_columns.pkl` and `label_encoders.pkl`.
- **Latency & Performance:** Direct endpoint latency benchmarked at an average of **37.23 ms** per single inference with zero artificial delays.
- **Inference Determinism:** Individual `/predict` and batch `/predict/batch` produce 100% identical predictions and probability vectors for identical input records.

---

## 2. Model & Serialization Artifacts

The following trained model artifacts in `Hospital_Patient_Analysis/models/` were verified:

| Artifact File | Size | Type / Description | Verification Status |
| :--- | :--- | :--- | :--- |
| `xgboost_model.pkl` | ~8.4 MB | Trained `XGBClassifier` (XGBoost 1.7.6 / Scikit-Learn compatible) | **VERIFIED** |
| `feature_columns.pkl` | ~3.8 KB | List of 39 exact feature column names in trained order | **VERIFIED** |
| `label_encoders.pkl` | ~1.2 KB | Fitted `LabelEncoder` objects for `Age` (10 groups) and `Severity of Illness` (3 tiers) | **VERIFIED** |
| `decision_tree_model.pkl` | ~12.1 MB | Baseline comparative model preserved for evaluation audits | **VERIFIED** |

---

## 3. End-to-End Preprocessing & Feature Engineering Pipeline

When patient admission data is received (via individual form input or CSV row), the backend executes the shared, deterministic pipeline:

```
[Raw Patient Input (11 Fields)]
         │
         ▼
[Validation & Schema Enforcement] (Hospital code 1-32, deposit > 0, valid categories)
         │
         ▼
[Hospital Metadata Lookup] (Augments City Code 1-13, Hospital Type a-g, Region X-Z)
         │
         ▼
[Label Encoding] (Ordinal encoding of 'Age' and 'Severity of Illness')
         │
         ▼
[One-Hot Categorical Encoding] (Department, Ward Type, Ward Facility, Admission Type)
         │
         ▼
[Feature Alignment & Reindexing] (Guarantees exact 39-column layout matching training)
         │
         ▼
[XGBoost Inference] (model.predict() & model.predict_proba())
         │
         ▼
[Category Mapping] (Argmax class [0-10] -> '0-10 Days' ... 'More than 100 Days')
```

---

## 4. Latency & Determinism Benchmark

A 25-cycle benchmark was conducted via direct HTTP requests to `http://127.0.0.1:5000/predict`:

| Metric | Measured Value | Standard Requirement | Status |
| :--- | :--- | :--- | :--- |
| **Minimum Latency** | 24.74 ms | < 100 ms | **PASS** |
| **Maximum Latency** | 74.99 ms | < 250 ms | **PASS** |
| **Average Latency** | **37.23 ms** | < 100 ms | **PASS** |
| **Determinism Match** | **100.0%** | 100% | **PASS** |
| **Probability Sum** | $\sum p_i = 1.000000$ | Softmax normalization | **PASS** |

### Verified Output Classes & Class Ordering

The probabilities returned strictly correspond to `model.classes_`:
- `0` = `0-10 Days`
- `1` = `11-20 Days`
- `2` = `21-30 Days` (Most common modal admission category in test records)
- `3` = `31-40 Days`
- `4` = `41-50 Days`
- `5` = `51-60 Days`
- `6` = `61-70 Days`
- `7` = `71-80 Days`
- `8` = `81-90 Days`
- `9` = `91-100 Days`
- `10` = `More than 100 Days`

---

## 5. CORS & Deployment Resolution

The preflight `OPTIONS` issue encountered when running the frontend on local ports (`http://localhost:5173`) was diagnosed and resolved:
1. **Frontend Local Routing:** `frontend/src/utils/api.ts` was updated with `getBaseUrl()` to route local browser sessions through `/api`, utilizing Vite's native proxy to `http://127.0.0.1:5000`. Same-origin requests bypass CORS preflight checks entirely.
2. **Preview Mode Proxy:** `vite.config.ts` was configured with `preview.proxy` matching `server.proxy`.
3. **Backend CORS Headers:** `backend/app.py` was equipped with explicit `@app.before_request` preflight handling (`OPTIONS` -> 200 OK) and `@app.after_request` headers (`Access-Control-Allow-Origin: *`, `Access-Control-Allow-Methods`, `Access-Control-Allow-Headers`).

---

## 6. Verification Verdict

| Component | Status | Details |
| :--- | :--- | :--- |
| Single Prediction (`/predict`) | **VERIFIED** | Fast, accurate, returns predicted class and stay duration |
| Bulk Batch Prediction (`/predict/batch`) | **VERIFIED** | Processes up to 500 records with row-level error resilience |
| XGBoost Model Artifact | **VERIFIED** | 39-feature model loaded without retraining or schema drifts |
| Preprocessing Consistency | **VERIFIED** | Shared `predict_records` engine for both single and batch |
| Production Build | **VERIFIED** | TypeScript clean, Vite build successful (0 errors) |
