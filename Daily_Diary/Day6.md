# Day 6 – NumPy Array Indexing, Slicing and Mathematical Operations

## Objective of the Day
To manipulate NumPy arrays through indexing, slicing, reshaping, and vectorized math operations.

## Topics Covered
- 1D and 2D array indexing and slice syntax (`start:stop:step`)
- Conditional boolean filtering on NumPy arrays
- Element-wise arithmetic and vectorized operations
- Array reshaping (`reshape()`), aggregation (`sum`, `mean`, `min`, `max`), and `axis` parameter

## Detailed Description of Work Performed
Building on yesterday's array basics, today I focused on accessing array subsets and executing mathematical calculations directly on arrays. I practiced extracting specific rows, columns, and sub-matrices from 2D arrays, filtering values with boolean masks, reshaping flat arrays into grids, and running element-wise arithmetic and statistical aggregations across rows (`axis=1`) and columns (`axis=0`).

## Practical Activities / Implementation
- Sliced targeted rows, columns, and sub-blocks from 2D NumPy matrices.
- Performed element-wise addition, subtraction, multiplication, and square roots across arrays.
- Reshaped 1D arrays into 2D matrices using `.reshape()` and computed column/row totals with `axis`.
- Filtered numeric elements above a threshold using boolean indexing.

## Tools and Technologies Used
- Python 3.x
- NumPy
- Jupyter Notebook

## Key Learnings / Outcomes
- Learned how vectorized operations replace explicit loops for cleaner numerical code.
- Understood the role of `axis=0` (down columns) and `axis=1` (across rows) in array aggregations.
- Gained confidence slicing and reshaping multi-dimensional numeric data.
