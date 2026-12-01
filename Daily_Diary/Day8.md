# Day 8 – Pandas DataFrames and CSV/Excel File Handling

## Objective of the Day
To create two-dimensional Pandas DataFrames and load or save tabular CSV and Excel datasets.

## Topics Covered
- Structure of a Pandas `DataFrame` (rows, columns, and heterogeneous types)
- Creating DataFrames from dictionaries and lists
- Reading and writing CSV and Excel files (`read_csv`, `read_excel`, `to_csv`)
- Initial dataset inspection using `head()`, `tail()`, `info()`, `shape`, `columns`, and `describe()`

## Detailed Description of Work Performed
Today I moved to Pandas DataFrames, the primary structure used to represent spreadsheet-like tabular datasets in Python. I learned how each column in a DataFrame behaves like a `Series` sharing a common row index. I practiced loading sample CSV and Excel datasets from disk, checking row counts, column names, data types, and summary statistics, and exporting modified DataFrames back to CSV files.

## Practical Activities / Implementation
- Constructed sample employee and sales DataFrames from Python dictionaries.
- Loaded external tabular files with `pd.read_csv()` and `pd.read_excel()`.
- Inspected schema and summary statistics using `.head()`, `.tail()`, `.info()`, `.shape`, and `.describe()`.
- Saved processed output cleanly using `.to_csv(index=False)`.

## Tools and Technologies Used
- Python 3.x
- Pandas
- Jupyter Notebook

## Key Learnings / Outcomes
- Learned how to ingest real-world CSV and Excel datasets into Python for analysis.
- Adopted a standard first-look routine (`shape`, `info`, `head`, `describe`) whenever opening a new file.
- Understood why `index=False` prevents extra unnamed index columns during CSV export.
