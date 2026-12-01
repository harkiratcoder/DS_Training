# Day 7 – Introduction to Pandas and Series

## Objective of the Day
To understand the Pandas library and work with one-dimensional labeled `Series` objects.

## Topics Covered
- Role of Pandas in Python data analysis
- Creating Pandas `Series` from Python lists, NumPy arrays, and dictionaries
- Custom index labels vs. default integer positions
- Inspecting `Series` attributes (`index`, `values`, `dtype`, `shape`) and basic operations

## Detailed Description of Work Performed
On Day 7, I started learning Pandas, starting with its core one-dimensional structure: the `Series`. Unlike raw NumPy arrays, a Pandas `Series` attaches explicit labels (an index) to each data value, making named lookups and aligned arithmetic straightforward. I practiced constructing Series objects from lists, NumPy vectors, and dictionaries, and performed basic indexing, slicing, and descriptive checks.

## Practical Activities / Implementation
- Imported `pandas as pd` and created labeled `Series` objects for sample marks and monthly figures.
- Accessed elements by custom string index labels as well as integer positions.
- Executed basic summary operations (`.mean()`, `.max()`, `.min()`, `.value_counts()`) on Series data.

## Tools and Technologies Used
- Python 3.x
- Pandas
- NumPy
- Jupyter Notebook

## Key Learnings / Outcomes
- Understood how Pandas extends NumPy arrays with meaningful row/index labels.
- Learned how dictionary keys automatically become index labels when converting to a `Series`.
- Built a clear foundation before scaling up to two-dimensional DataFrames.
