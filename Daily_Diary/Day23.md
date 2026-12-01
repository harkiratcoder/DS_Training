# Day 23 – SQL GROUP BY and HAVING Clauses

## Objective of the Day
To segment data into groups using `GROUP BY` and filter aggregated groups with `HAVING`.

## Topics Covered
- Grouping rows by one or more columns with `GROUP BY`
- Combining `GROUP BY` with `COUNT()`, `SUM()`, and `AVG()`
- Filtering row-level records (`WHERE`) vs. group-level summaries (`HAVING`)
- Understanding SQL query execution order

## Detailed Description of Work Performed
Today I learned how to break overall database totals down by category, region, or time period using `GROUP BY`. A central focus was distinguishing `WHERE` from `HAVING`: `WHERE` filters individual rows before grouping happens, whereas `HAVING` filters grouped aggregates afterward. I also reviewed SQL's logical execution sequence to avoid common grouping syntax mistakes.

## Practical Activities / Implementation
- Wrote `GROUP BY` queries counting records and summing values across departments and regions.
- Used multi-column `GROUP BY` to analyze cross-segments (e.g., category by region).
- Applied `HAVING COUNT(*) >= ...` and `HAVING AVG(...) > ...` to isolate high-activity groups.

## Tools and Technologies Used
- SQL
- SQLite
- Visual Studio Code

## Key Learnings / Outcomes
- Mastered the exact distinction between `WHERE` (pre-grouping) and `HAVING` (post-grouping).
- Understood why every non-aggregated column in `SELECT` must appear in `GROUP BY`.
- Saw the direct parallel between SQL `GROUP BY` and Pandas `.groupby()`.
