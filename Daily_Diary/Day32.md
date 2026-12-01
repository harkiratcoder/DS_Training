# Day 32 – Basic Classification Workflow and Model Prediction

## Objective of the Day
To train a simple Classification model in Scikit-learn and generate category predictions.

## Topics Covered
- Encoding simple categorical text columns into numeric form for modeling
- Fitting a basic classifier (`LogisticRegression` or `DecisionTreeClassifier`) in Scikit-learn
- Predicting class labels on test inputs with `.predict()`
- Testing predictions on new sample input records

## Detailed Description of Work Performed
Today I followed an introductory classification workflow in Python using Scikit-learn on a small sample dataset (such as iris/lead classification). After converting simple text labels and dividing data into training and test sets, I trained a basic `DecisionTreeClassifier` and `LogisticRegression` model, ran `.predict()` on `X_test`, and inspected predicted class labels alongside true test labels.

## Practical Activities / Implementation
- Prepared a small practice dataset and applied basic `train_test_split`.
- Trained a basic classifier using `.fit(X_train, y_train)` in Scikit-learn.
- Generated predicted classes on `X_test` and tested prediction output on a single custom input sample.

## Tools and Technologies Used
- Python 3.x
- Scikit-learn
- Pandas
- Jupyter Notebook

## Key Learnings / Outcomes
- Saw that Scikit-learn classification uses the exact same `fit()` and `predict()` workflow as regression.
- Understood why text categories must be encoded numerically before feeding them into ML models.
- Practiced verifying predicted categories against actual test targets.
