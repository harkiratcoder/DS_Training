# Day 24 – SQL Joins: INNER JOIN, LEFT JOIN and RIGHT JOIN

## Objective of the Day
To combine related records across multiple relational tables using SQL `JOIN` operations.

## Topics Covered
- Linking normalized tables via Primary and Foreign Keys
- `INNER JOIN` for retrieving matched records present in both tables
- `LEFT JOIN` for keeping all left-table rows regardless of matches
- `RIGHT JOIN` concepts and detecting unmatched records using `NULL` checks

## Detailed Description of Work Performed
On Day 24, I practiced combining information spread across separate tables using SQL joins. Using sample customer, order, and category tables, I traced how `INNER JOIN` returns only rows with matching keys in both tables, how `LEFT JOIN` preserves every primary row while padding unmatched fields with `NULL`, and how `RIGHT JOIN` mirrors that behavior from the opposite side.

## Practical Activities / Implementation
- Joined customer and transaction tables using `INNER JOIN` on matching customer IDs.
- Used `LEFT JOIN` to list all customers alongside order totals, including customers with zero orders.
- Combined `JOIN` clauses with `GROUP BY` and `ORDER BY` to rank top entities.

## Tools and Technologies Used
- SQL
- SQLite
- Visual Studio Code

## Key Learnings / Outcomes
- Understood how join types directly affect output row counts and summary totals.
- Learned how `LEFT JOIN` combined with `IS NULL` helps identify missing or orphan relationships.
- Gained confidence writing clean table-aliased multi-table SQL queries.
