# Day 34 – Basic Model Evaluation: Accuracy, Precision and Recall

## Objective of the Day
To understand fundamental classification evaluation metrics and interpret basic model results.

## Topics Covered
- Why checking predictions against actual test labels matters
- Understanding Accuracy as the share of correct predictions
- Basic idea of a Confusion Matrix (Correct vs. Incorrect class predictions)
- Simple definitions of Precision and Recall using `sklearn.metrics`

## Detailed Description of Work Performed
Today I studied how we measure whether a basic classification model is performing well. Starting with overall Accuracy—the percentage of test predictions matching actual labels—I also learned why Accuracy alone can be misleading when one category appears far more often than others. I practiced computing Accuracy, Precision, Recall, and a simple Confusion Matrix using `sklearn.metrics`.

## Practical Activities / Implementation
- Computed `accuracy_score(y_test, y_pred)` on a basic Scikit-learn classifier.
- Printed `confusion_matrix(y_test, y_pred)` and `classification_report(y_test, y_pred)`.
- Compared Precision (how often predicted positives are right) and Recall (how many actual positives were found) on sample outputs.

## Tools and Technologies Used
- Python 3.x
- Scikit-learn
- Pandas
- Jupyter Notebook

## Key Learnings / Outcomes
- Learned how to use `sklearn.metrics` to evaluate a classification model objectively.
- Understood the basic intuition separating Accuracy, Precision, and Recall.
- Recognized why inspecting a confusion matrix gives clearer insight than a single percentage score.
