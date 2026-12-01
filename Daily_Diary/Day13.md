# Day 13 – Creating Charts: Bar Charts, Line Charts, Histograms and Pie Charts

## Objective of the Day
To select and construct core chart types tailored to different analytical comparisons and distributions.

## Topics Covered
- Bar charts (`plt.bar`, `plt.barh`) for categorical comparisons
- Line charts (`plt.plot`) for sequential or time-based trends
- Histograms (`plt.hist`) for inspecting numerical frequency distributions
- Pie charts (`plt.pie`) for proportional share breakdown and when to avoid clutter

## Detailed Description of Work Performed
Today I focused on matching the right visual chart to each type of analytical question. Using sample sales and demographic datasets, I built line plots to display trends over months, vertical and horizontal bar charts to compare totals across categories, histograms with varied bin counts to view numerical spread, and pie charts for simple part-to-whole shares.

## Practical Activities / Implementation
- Built a monthly trend Line Chart tracking values across ordered time intervals.
- Created Bar Charts comparing product and department counts with value readability.
- Plotted Histograms with custom bin sizes (`bins=15`, `bins=25`) to inspect skewness.
- Generated a Pie Chart with percentage labels (`autopct='%1.1f%%'`) for category share.

## Tools and Technologies Used
- Python 3.x
- Matplotlib
- Pandas
- Jupyter Notebook

## Key Learnings / Outcomes
- Learned clear criteria for selecting bar charts vs. histograms vs. line plots vs. pie charts.
- Saw how histogram bin width affects how clearly a distribution's shape is visible.
- Understood why pie charts work best only when there are a small number of categories.
