# Day 10 – Data Cleaning: Handling Missing Values and Duplicate Records

## Objective of the Day
To identify and resolve missing values, duplicate rows, and basic formatting inconsistencies in datasets.

## Topics Covered
- Detecting missing values with `isnull().sum()` and calculating missing percentages
- Removing incomplete rows/columns with `dropna()`
- Imputing missing entries with `fillna()` (mean, median, and mode)
- Detecting and dropping duplicate records (`duplicated()`, `drop_duplicates()`)
- Basic type conversions (`astype()`) and string whitespace trimming

## Detailed Description of Work Performed
Today marked the completion of Phase 1 with a practical focus on data cleaning—one of the most important steps before analysis or modeling. Using messy practice datasets, I quantified null counts per column, compared dropping missing rows versus filling numeric nulls with mean/median and categorical nulls with mode, removed duplicate records, and standardized text casing and numeric data types.

## Practical Activities / Implementation
- Audited sample datasets for missing values using `df.isnull().sum()`.
- Handled missing numeric values via mean/median imputation and categorical nulls via `.mode()[0]`.
- Counted duplicate records with `df.duplicated().sum()` and cleaned them using `drop_duplicates()`.
- Standardized string columns with `.str.strip()` and exported cleaned CSV outputs.

## Tools and Technologies Used
- Python 3.x
- Pandas
- NumPy
- Jupyter Notebook

## Key Learnings / Outcomes
- Understood why dirty data leads to misleading summary averages and model errors.
- Learned how to decide between `dropna()` and statistical `fillna()` imputation.
- Completed Phase 1 with a reliable workflow from raw file ingestion to cleaned tabular output.
