# Day 42 – Dataset Understanding, Data Exploration and Preprocessing for StayWise

## Objective of the Day
To explore, clean, and prepare the Healthcare Analytics II dataset (`train_data.csv`) for modeling and analytics.

## Topics Covered
- Inspecting the Kaggle Healthcare Analytics II dataset (`318,438` records, `18` columns)
- Auditing missing values (`Bed Grade`: 113 missing; `City_Code_Patient`: 4,532 missing) and duplicates (`0`)
- Exploratory analysis of stay distributions, departments, severity tiers, and age groups
- Imputing missing entries and saving `data/processed/cleaned_train_data.csv`

## Detailed Description of Work Performed
Today I worked through dataset profiling, EDA, and preprocessing in `notebooks/01_Data_Understanding.ipynb`. Loading `train_data.csv` confirmed 318,438 hospital admission records across 32 hospitals and 5 departments, with zero duplicates and missing values isolated to `Bed Grade` (113 rows) and `City_Code_Patient` (4,532 rows). After exploring target stay distributions (peaking at `21-30` days), I imputed missing entries cleanly and exported `cleaned_train_data.csv`.

## Practical Activities / Implementation
- Inspected dataset shape, column types, missing-value percentages, and duplicate counts in Jupyter Notebook.
- Visualized the 11-class `Stay` distribution and feature breakdowns using Matplotlib and Seaborn.
- Applied mode/missing-value imputation and exported `data/processed/cleaned_train_data.csv` (0 nulls).

## Tools and Technologies Used
- Python 3.x
- Pandas
- NumPy
- Matplotlib
- Seaborn
- Jupyter Notebook

## Key Learnings / Outcomes
- Saw directly how Phase 1 and Phase 2 cleaning and EDA practices apply to a 318k+ row real-world dataset.
- Created a verified, null-free CSV file shared consistently by model training and historical analytics.
