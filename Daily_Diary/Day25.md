# Day 25 – Practical SQL Queries and Basic CRM Data Extraction

## Objective of the Day
To apply SQL querying skills to extract and summarize practical CRM datasets.

## Topics Covered
- Designing multi-step SQL queries combining joins, filters, grouping, and sorting
- Basic `CASE WHEN` conditional labeling inside queries
- Extracting clean Customer Relationship Management (CRM) summaries (leads, regions, status counts)
- Connecting SQLite query outputs into Pandas DataFrames for Python inspection

## Detailed Description of Work Performed
Wrapping up Phase 3, today I applied SQL concepts to a practical CRM data extraction exercise. I wrote queries joining customer contact records with interaction logs, segmented accounts using simple `CASE WHEN` labels, aggregated activity counts per lead status, and loaded extracted SQL results into Pandas using `sqlite3` to verify how database queries feed directly into Python analytics.

## Practical Activities / Implementation
- Extracted regional customer counts, conversion statuses, and top account summaries from sample CRM tables.
- Used `CASE WHEN` in `SELECT` to group activity scores into Low, Medium, and High tiers.
- Ran a SQLite query inside Python via `pd.read_sql_query()` and verified the resulting DataFrame.

## Tools and Technologies Used
- SQL
- SQLite
- Python (`sqlite3`)
- Pandas
- Visual Studio Code

## Key Learnings / Outcomes
- Integrated Phase 3 SQL querying with Phase 1–2 Python and Pandas analysis.
- Practiced translating business reporting requests (such as CRM segment extraction) into clear SQL queries.
- Completed SQL fundamentals with practical experience across filtering, aggregation, and table joins.
