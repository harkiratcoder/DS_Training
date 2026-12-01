# Day 15 – Descriptive Statistics: Mean, Median and Mode

## Objective of the Day
To understand measures of central tendency and when each measure best summarizes a dataset.

## Topics Covered
- Definition and computation of Arithmetic Mean, Median, and Mode
- Sensitivity of the Mean to extreme outliers and skewed distributions
- Robustness of the Median for skewed numerical data
- Using Mode for categorical and discrete frequency data

## Detailed Description of Work Performed
Today's session focused on descriptive statistics, starting with measures of central tendency. I reviewed how Mean, Median, and Mode summarize the typical value of a variable in different ways. Through hands-on examples in Python, I observed how a single extreme value shifts the Mean noticeably while leaving the Median stable—explaining why Median or Mode is often preferred during data imputation.

## Practical Activities / Implementation
- Computed mean, median, and mode manually and verified results with Pandas `.mean()`, `.median()`, and `.mode()`.
- Tested the impact of adding extreme outliers to a sample dataset and compared mean vs. median drift.
- Visualized mean and median vertical lines over a skewed histogram in Matplotlib.

## Tools and Technologies Used
- Python 3.x
- Pandas
- NumPy
- Matplotlib
- Jupyter Notebook

## Key Learnings / Outcomes
- Understood why the Mean can misrepresent typical values in right-skewed financial or stay-duration data.
- Learned when to use Mode (categorical columns) versus Median (skewed numeric columns).
- Connected descriptive central tendency directly back to Day 10 missing-value imputation choices.
