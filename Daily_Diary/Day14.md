# Day 14 – Introduction to Seaborn and Statistical Visualizations

## Objective of the Day
To create statistical visualizations concisely using Seaborn with Pandas DataFrames.

## Topics Covered
- Seaborn integration with Pandas DataFrames and aesthetic themes
- Categorical frequency plots (`countplot`, `barplot`) with `hue` grouping
- Distribution plots (`histplot`, `kdeplot`) and Box Plots (`boxplot`) for outlier detection
- Scatter plots (`scatterplot`), `pairplot()`, and correlation Heatmaps (`heatmap()`)

## Detailed Description of Work Performed
On Day 14, I explored Seaborn, which builds on Matplotlib to make statistical graphics quicker and cleaner to produce directly from DataFrames. I practiced using `countplot` for categories, `boxplot` to examine quartiles and potential outliers, `histplot` with density curves, and `heatmap()` to visualize pairwise numeric correlations clearly.

## Practical Activities / Implementation
- Created grouped `countplot` and `barplot` visuals using Seaborn's `hue` parameter.
- Built Box Plots across categories to spot median shifts and extreme outliers.
- Generated a `pairplot` and an annotated correlation heatmap (`sns.heatmap(corr, annot=True)`).

## Tools and Technologies Used
- Python 3.x
- Seaborn
- Matplotlib
- Pandas
- Jupyter Notebook

## Key Learnings / Outcomes
- Observed how Seaborn reduces boilerplate code when visualizing DataFrame relationships.
- Learned how Box Plots visually summarize median, interquartile range, and outlier points.
- Used correlation heatmaps to spot strongly related numerical attributes quickly.
