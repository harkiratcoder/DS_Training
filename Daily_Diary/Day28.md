# Day 28 – Understanding Datasets, Features, Labels and Train-Test Split

## Objective of the Day
To identify features (`X`) and target labels (`y`) and split datasets into training and testing subsets.

## Topics Covered
- Meaning of Features (input columns `X`) and Target/Label (output column `y`)
- Basic data preparation steps before modeling (checking nulls and numeric format)
- Why models must be tested on unseen data rather than training data
- Using `train_test_split` from Scikit-learn

## Detailed Description of Work Performed
Today I learned how a tabular Pandas DataFrame is prepared before passing it to a Machine Learning model. I practiced separating predictor columns (`X`) from the target column (`y`) and studied why evaluating a model on the exact data it trained on gives an unrealistic impression. Using Scikit-learn's `train_test_split`, I split sample datasets into training (80%) and testing (20%) partitions.

## Practical Activities / Implementation
- Separated `X` (features) and `y` (label) on small CSV practice datasets.
- Applied `train_test_split(X, y, test_size=0.2, random_state=42)` in Jupyter Notebook.
- Checked row counts and shapes (`X_train.shape`, `X_test.shape`) to confirm the split.

## Tools and Technologies Used
- Python 3.x
- Pandas
- Scikit-learn
- Jupyter Notebook

## Key Learnings / Outcomes
- Understood the purpose of keeping a separate test split to simulate unseen real-world inputs.
- Learned how `random_state` keeps train-test splits reproducible across runs.
- Practiced inspecting feature shapes cleanly before fitting a basic model.
