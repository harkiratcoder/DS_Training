# Day 11 – Introduction to Exploratory Data Analysis (EDA)

## Objective of the Day
To learn the systematic process of Exploratory Data Analysis for understanding dataset structure and patterns.

## Topics Covered
- Goals and steps of Exploratory Data Analysis (EDA)
- Distinguishing numerical vs. categorical variables
- Univariate inspection: category frequencies and value ranges
- Bivariate exploration using `groupby()` summaries and `pd.crosstab()`

## Detailed Description of Work Performed
Starting Phase 2, today I studied how Exploratory Data Analysis helps analysts understand a dataset's behavior before building charts or predictive models. I practiced separating features into categorical and numerical groups, inspecting unique category counts, scanning minimum and maximum bounds for suspicious entries, and building cross-tabulations to observe how variables relate to one another.

## Practical Activities / Implementation
- Profiled sample datasets by checking dimensions, data types, unique counts, and missingness.
- Computed category frequency tables with `value_counts(normalize=True)`.
- Built `pd.crosstab()` tables and `groupby()` summaries comparing outcomes across groups.

## Tools and Technologies Used
- Python 3.x
- Pandas
- NumPy
- Jupyter Notebook

## Key Learnings / Outcomes
- Learned that EDA reveals hidden anomalies, class imbalances, and key relationships early.
- Practiced forming clear questions about a dataset and answering them systematically with Pandas summaries.
- Prepared structured findings ready for visual storytelling.
