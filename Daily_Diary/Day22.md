# Day 22 – SQL Aggregate Functions: COUNT, SUM, AVG, MIN and MAX

## Objective of the Day
To compute summary metrics directly across database tables using SQL aggregate functions.

## Topics Covered
- Counting rows vs. non-null column entries (`COUNT(*)` vs. `COUNT(col)`)
- Calculating totals and averages with `SUM()` and `AVG()`
- Finding boundary values with `MIN()` and `MAX()`
- Rounding and aliasing aggregate outputs cleanly (`ROUND()` and `AS`)

## Detailed Description of Work Performed
On Day 22, I learned how SQL computes summary metrics over large tables without transferring every raw row into Python first. I explored the behavior of `COUNT(*)`, `COUNT(column)` (which ignores `NULL`s), `SUM()`, `AVG()`, `MIN()`, and `MAX()`, and paired aggregate functions with `WHERE` filters to measure counts, totals, and averages on targeted subsets.

## Practical Activities / Implementation
- Computed total record counts and distinct category counts with `COUNT(*)` and `COUNT(DISTINCT col)`.
- Calculated total revenue, average order value, minimum, and maximum amounts on sample tables.
- Combined `WHERE` clauses with aggregate functions to summarize filtered segments.

## Tools and Technologies Used
- SQL
- SQLite
- Visual Studio Code

## Key Learnings / Outcomes
- Clarified the difference between `COUNT(*)` and `COUNT(column)` when `NULL` values exist.
- Learned how aggregate functions condense thousands of rows into single KPI values.
- Practiced aliasing and rounding aggregate outputs for cleaner reporting.
