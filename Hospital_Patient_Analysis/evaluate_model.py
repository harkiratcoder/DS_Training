import os
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix,
)
from sklearn.dummy import DummyClassifier

def run_evaluation():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    data_path = os.path.join(base_dir, "data", "processed", "cleaned_train_data.csv")
    models_dir = os.path.join(base_dir, "models")
    
    print(f"Loading dataset from {data_path}...")
    df_clean = pd.read_csv(data_path)
    total_records = len(df_clean)
    
    df_ml = df_clean.copy()
    df_ml.drop(columns=["case_id", "patientid"], inplace=True)
    
    # Load feature encoders
    label_encoders = joblib.load(os.path.join(models_dir, "label_encoders.pkl"))
    for col in ["Age", "Severity of Illness"]:
        df_ml[col] = label_encoders[col].transform(df_ml[col])
        
    # Bed grade mode imputation
    df_ml["Bed Grade"] = df_ml["Bed Grade"].fillna(df_ml["Bed Grade"].mode()[0]).astype(int)
    
    # One-hot encoding
    df_ml = pd.get_dummies(
        df_ml,
        columns=[
            "Hospital_type_code",
            "Hospital_region_code",
            "Department",
            "Ward_Type",
            "Ward_Facility_Code",
            "Type of Admission",
        ]
    )
    
    # Target encoding
    stay_encoder = LabelEncoder()
    df_ml["Stay"] = stay_encoder.fit_transform(df_ml["Stay"])
    class_labels = list(stay_encoder.classes_)
    
    # Align feature columns
    feature_columns = joblib.load(os.path.join(models_dir, "feature_columns.pkl"))
    X = df_ml.drop("Stay", axis=1)[feature_columns]
    y = df_ml["Stay"]
    
    # 80/20 train/test split matching training protocol (random_state=42)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    
    print(f"Dataset split: Train = {len(X_train):,}, Test = {len(X_test):,}")
    
    # Load model (read-only)
    model_path = os.path.join(models_dir, "xgboost_model.pkl")
    print(f"Loading model from {model_path}...")
    model = joblib.load(model_path)
    
    # Inferences on test set
    print("Running model predictions on held-out test set (63,688 records)...")
    y_pred = model.predict(X_test)
    
    # Model evaluation metrics
    acc = float(accuracy_score(y_test, y_pred))
    bal_acc = float(balanced_accuracy_score(y_test, y_pred))
    macro_p = float(precision_score(y_test, y_pred, average="macro", zero_division=0))
    macro_r = float(recall_score(y_test, y_pred, average="macro", zero_division=0))
    macro_f1 = float(f1_score(y_test, y_pred, average="macro", zero_division=0))
    weighted_f1 = float(f1_score(y_test, y_pred, average="weighted", zero_division=0))
    
    # Per-class metrics
    p_per_class = precision_score(y_test, y_pred, average=None, zero_division=0)
    r_per_class = recall_score(y_test, y_pred, average=None, zero_division=0)
    f1_per_class = f1_score(y_test, y_pred, average=None, zero_division=0)
    cm = confusion_matrix(y_test, y_pred)
    support_per_class = cm.sum(axis=1)
    
    # Majority-class Baseline
    print("Evaluating majority-class dummy baseline on test set...")
    dummy = DummyClassifier(strategy="most_frequent")
    dummy.fit(X_train, y_train)
    y_pred_baseline = dummy.predict(X_test)
    
    majority_class_idx = int(y_pred_baseline[0])
    majority_class_label = class_labels[majority_class_idx]
    
    base_acc = float(accuracy_score(y_test, y_pred_baseline))
    base_bal_acc = float(balanced_accuracy_score(y_test, y_pred_baseline))
    base_macro_p = float(precision_score(y_test, y_pred_baseline, average="macro", zero_division=0))
    base_macro_r = float(recall_score(y_test, y_pred_baseline, average="macro", zero_division=0))
    base_macro_f1 = float(f1_score(y_test, y_pred_baseline, average="macro", zero_division=0))
    base_weighted_f1 = float(f1_score(y_test, y_pred_baseline, average="weighted", zero_division=0))
    
    # Format per-class performance table
    per_class_metrics = []
    for idx, label in enumerate(class_labels):
        per_class_metrics.append({
            "classIndex": idx,
            "label": label,
            "precision": round(float(p_per_class[idx]), 4),
            "recall": round(float(r_per_class[idx]), 4),
            "f1Score": round(float(f1_per_class[idx]), 4),
            "support": int(support_per_class[idx]),
            "percentageOfTestSet": round(float(support_per_class[idx] / len(X_test) * 100), 2)
        })
        
    # Normalised confusion matrix (percentages of true class)
    cm_norm = np.zeros_like(cm, dtype=float)
    for i in range(len(cm)):
        row_sum = cm[i].sum()
        if row_sum > 0:
            cm_norm[i] = np.round(cm[i] / row_sum * 100, 2)
            
    evaluation_payload = {
        "metadata": {
            "modelName": "XGBoost Classifier",
            "modelType": "Gradient Boosted Decision Trees",
            "totalRecords": total_records,
            "trainSetSize": len(X_train),
            "testSetSize": len(X_test),
            "testSplitRatio": 0.20,
            "splitRandomState": 42,
            "numFeatures": len(feature_columns),
            "numClasses": len(class_labels),
            "evaluationDataset": "Kaggle Healthcare Analytics II (De-identified)",
            "evaluationType": "Held-Out Test Set Evaluation (Unseen Data)",
            "evaluationDate": "2026-11-23",
            "isClinicallyValidated": False,
            "status": "Academic Research Prototype"
        },
        "overallMetrics": {
            "accuracy": round(acc, 4),
            "balancedAccuracy": round(bal_acc, 4),
            "macroPrecision": round(macro_p, 4),
            "macroRecall": round(macro_r, 4),
            "macroF1": round(macro_f1, 4),
            "weightedF1": round(weighted_f1, 4)
        },
        "baselineComparison": {
            "baselineType": "Majority-Class (Zero-Rule Classifier)",
            "majorityClassIndex": majority_class_idx,
            "majorityClassLabel": majority_class_label,
            "metrics": {
                "accuracy": round(base_acc, 4),
                "balancedAccuracy": round(base_bal_acc, 4),
                "macroPrecision": round(base_macro_p, 4),
                "macroRecall": round(base_macro_r, 4),
                "macroF1": round(base_macro_f1, 4),
                "weightedF1": round(base_weighted_f1, 4)
            },
            "accuracyDelta": round(acc - base_acc, 4),
            "weightedF1Delta": round(weighted_f1 - base_weighted_f1, 4)
        },
        "classLabels": class_labels,
        "perClassPerformance": per_class_metrics,
        "confusionMatrix": {
            "rawCounts": cm.tolist(),
            "normalizedPercentages": cm_norm.tolist()
        },
        "limitations": [
            "Moderate 11-class multiclass accuracy (42.70%): length-of-stay is inherently noisy due to unpredictable clinical and social discharge variables.",
            "Extreme class imbalance: Common stay duration bins (e.g. 11-20 and 21-30 days) represent over 52% of test cases, while rare classes (e.g. 61-70, 91-100 days) represent under 1% each.",
            "Low sensitivity on tail classes: Class 6 (61-70 days) achieved 0.00 recall/precision due to severe class scarcity.",
            "De-identified dataset constraints: Features lack patient comorbidities, detailed laboratory results, post-op complications, and social support factors.",
            "Academic prototype: The model has not undergone clinical trial validation or regulatory approval (FDA, CE, CDSCO)."
        ]
    }
    
    # Save outputs
    backend_out = os.path.join(base_dir, "backend", "evaluation_results.json")
    frontend_data_dir = os.path.join(base_dir, "frontend", "src", "data")
    os.makedirs(frontend_data_dir, exist_ok=True)
    frontend_out = os.path.join(frontend_data_dir, "evaluation_results.json")
    
    with open(backend_out, "w", encoding="utf-8") as f:
        json.dump(evaluation_payload, f, indent=2)
    print(f"Saved backend evaluation to {backend_out}")
    
    with open(frontend_out, "w", encoding="utf-8") as f:
        json.dump(evaluation_payload, f, indent=2)
    print(f"Saved frontend evaluation to {frontend_out}")
    
    print("\n=== EVALUATION SUMMARY ===")
    print(f"Model Accuracy       : {acc*100:.2f}%")
    print(f"Majority Baseline Acc: {base_acc*100:.2f}% (Majority Class: {majority_class_label})")
    print(f"Accuracy Improvement: +{(acc - base_acc)*100:.2f}%")
    print(f"Balanced Accuracy    : {bal_acc*100:.2f}%")
    print(f"Weighted F1-Score    : {weighted_f1*100:.2f}%")
    print(f"Macro F1-Score       : {macro_f1*100:.2f}%")

if __name__ == "__main__":
    run_evaluation()
