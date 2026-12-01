# Day 21 – SQL Operators, ORDER BY and Filtering Records

## Objective of the Day
To write flexible multi-condition SQL filters and sort query outputs cleanly.

## Topics Covered
- Combining filters with `AND`, `OR`, and `NOT` operators
- Range and list filtering with `BETWEEN` and `IN`
- Text pattern matching with `LIKE` (`%` and `_` wildcards) and `IS NULL` checks
- Sorting results (`ORDER BY ASC/DESC`) and limiting rows (`LIMIT`)

## Detailed Description of Work Performed
Today I expanded my SQL querying skills to handle complex filtering conditions and ordered results. I practiced combining `AND` and `OR` logic using parentheses so operator precedence stays explicit, filtered ranges and sets concisely with `BETWEEN` and `IN`, matched partial strings with `LIKE`, checked for missing fields using `IS NULL`, and sorted top records using `ORDER BY` and `LIMIT`.

## Practical Activities / Implementation
- Wrote multi-condition `WHERE` queries combining `AND`, `OR`, `IN`, and `BETWEEN`.
- Used `LIKE` patterns to search names and prefixes safely.
- Detected missing attribute values with `IS NULL` and retrieved top-N records using `ORDER BY ... DESC LIMIT`.

## Tools and Technologies Used
- SQL
- SQLite
- Visual Studio Code

## Key Learnings / Outcomes
- Understood why `IS NULL` must be used instead of `= NULL` in SQL comparisons.
- Learned how `BETWEEN` and `IN` make range and multi-category filters cleaner and easier to read.
- Gained speed in sorting and extracting top or bottom records directly from tables.
