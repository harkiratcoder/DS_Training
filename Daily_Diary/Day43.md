# Day 43 – Basic Machine Learning Model Workflow for Patient Length-of-Stay Prediction

## Objective of the Day
To prepare engineered features, train the stay prediction classifier, and serialize model artifacts for the backend.

## Topics Covered
- Dropping ID fields (`case_id`, `patientid`) and encoding `Age` and `Severity of Illness` with `LabelEncoder`
- One-hot encoding hospital and clinical categories into 39 aligned model input features
- Training the classification model (`XGBClassifier`, compared with a basic Decision Tree model) on an 80/20 split
- Saving `xgboost_model.pkl`, `feature_columns.pkl`, and `label_encoders.pkl` with `joblib`

## Detailed Description of Work Performed
On Day 43, I prepared the StayWise machine learning workflow documented in the modeling notebooks. After removing patient and case identifiers, I encoded ordinal columns (`Age`, `Severity of Illness`) using `LabelEncoder` and applied one-hot encoding (`pd.get_dummies`) across hospital type, region, department, ward type, ward facility, and admission type—yielding 39 aligned features. Using an 80/20 split (254,750 train / 63,688 test), I worked with the serialized XGBoost classifier (`xgboost_model.pkl`) alongside preprocessing artifacts.

## Practical Activities / Implementation
- Generated `label_encoders.pkl` and `feature_columns.pkl` (39 features) so inference inputs align with training.
- Verified serialized loading of `models/xgboost_model.pkl` via `joblib.load()`.
- Connected the preprocessing and prediction steps into `backend/app.py` (`predict_records()`), exposing `/predict` and `/predict/batch`.

## Tools and Technologies Used
- Python 3.x
- Pandas
- Scikit-learn
- XGBoost
- Joblib
- Flask

## Key Learnings / Outcomes
- Understood why saving exact `feature_columns.pkl` and `label_encoders.pkl` prevents schema mismatches during API predictions.
- Successfully connected the saved model to a Flask REST endpoint accepting 11 user-friendly admission inputs.
