# Day 30 – Simple Regression Implementation using Scikit-learn

## Objective of the Day
To implement a basic Linear Regression model using Scikit-learn's `fit()` and `predict()` workflow.

## Topics Covered
- Importing `LinearRegression` from `sklearn.linear_model`
- Training a model using `.fit(X_train, y_train)`
- Generating predictions on test rows using `.predict(X_test)`
- Inspecting predicted vs. actual values and plotting the fitted regression line

## Detailed Description of Work Performed
Today I built my first working Machine Learning script using Scikit-learn's `LinearRegression` class. Following the standard `split -> fit -> predict` workflow covered over the past two days, I trained a simple regression model on a small sample dataset, generated predictions on the test split, printed the model's learned slope and intercept, and compared predicted outputs against actual test numbers.

## Practical Activities / Implementation
- Loaded a small sample dataset and split it into training and testing sets.
- Trained `LinearRegression()` with `.fit(X_train, y_train)` and predicted test outcomes via `.predict(X_test)`.
- Created a scatter plot overlaid with the predicted regression line using Matplotlib.

## Tools and Technologies Used
- Python 3.x
- Scikit-learn
- Pandas
- Matplotlib
- Jupyter Notebook

## Key Learnings / Outcomes
- Experienced Scikit-learn's clean, consistent API (`fit` and `predict`).
- Observed how predicted values compare with actual test values on unseen records.
- Completed an introductory hands-on Regression workflow from CSV loading to prediction.
