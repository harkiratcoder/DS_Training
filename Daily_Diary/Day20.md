# Day 20 – SQL SELECT, DISTINCT and WHERE Statements

## Objective of the Day
To retrieve specific columns, eliminate duplicates, and filter rows using foundational SQL clauses.

## Topics Covered
- Querying specific columns and all columns (`SELECT col1, col2` vs. `SELECT *`)
- Renaming output headers cleanly with column aliases (`AS`)
- Removing duplicate output values using `SELECT DISTINCT`
- Filtering rows with `WHERE` and basic comparison conditions (`=`, `!=`, `>`, `<`)

## Detailed Description of Work Performed
On Day 20, I practiced retrieving targeted records from relational tables using SQL's foundational query statements. I wrote `SELECT` queries picking only relevant fields, applied `AS` aliases to make output column names clearer, used `DISTINCT` to inspect unique categorical values, and filtered rows matching exact or numeric threshold criteria with `WHERE`.

## Practical Activities / Implementation
- Wrote `SELECT` queries retrieving selected columns from sample customer and order tables.
- Used `SELECT DISTINCT` to list unique cities, departments, and status categories.
- Applied `WHERE` conditions to retrieve records matching specific categories or numeric limits.

## Tools and Technologies Used
- SQL
- SQLite
- Visual Studio Code

## Key Learnings / Outcomes
- Learned to avoid `SELECT *` in production queries when only specific columns are needed.
- Used `DISTINCT` to audit categorical values quickly, similar to Pandas `.unique()`.
- Practiced clear query formatting for readability.
