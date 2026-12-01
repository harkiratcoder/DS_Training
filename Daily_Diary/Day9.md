# Day 9 – Data Filtering, Sorting and Data Selection using Pandas

## Objective of the Day
To slice, query, filter, and sort rows and columns in Pandas DataFrames accurately.

## Topics Covered
- Selecting single and multiple columns
- Row and column selection using `.loc[]` (label-based) and `.iloc[]` (position-based)
- Conditional row filtering with single and multiple logical criteria (`&`, `|`, `.isin()`)
- Sorting records with `sort_values()` and grouping basics with `groupby()`

## Detailed Description of Work Performed
On Day 9, I practiced extracting targeted subsets of tabular data using Pandas selection and filtering methods. I compared `.loc[]` for label-based slicing against `.iloc[]` for integer-position slicing, wrote multi-condition boolean filters wrapped properly in parentheses, used `.isin()` to match lists of categories, and ranked records using `sort_values()`.

## Practical Activities / Implementation
- Extracted targeted slices of rows and columns using both `.loc[]` and `.iloc[]`.
- Filtered sample datasets using compound conditions such as age thresholds and category lists.
- Sorted datasets in ascending and descending order by single and multiple columns.
- Practiced computing category totals with `.groupby()` and `.value_counts()`.

## Tools and Technologies Used
- Python 3.x
- Pandas
- Jupyter Notebook

## Key Learnings / Outcomes
- Clarified the distinction between `.loc[]` and `.iloc[]` when slicing DataFrames.
- Learned proper syntax (`&` and `|` with parentheses) for combining multiple Pandas filter conditions.
- Saw how filtering and grouping turn large tables into focused analytical slices.
