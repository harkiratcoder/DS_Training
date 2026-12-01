# Day 16 – Standard Deviation, Variance and Correlation

## Objective of the Day
To measure data spread using variance and standard deviation and quantify linear relationships using correlation.

## Topics Covered
- Measures of dispersion: Range, Interquartile Range (IQR), Variance, and Standard Deviation
- Interpreting low vs. high standard deviation
- Understanding positive, negative, and zero linear correlation
- Computing correlation matrices (`df.corr()`) and recognizing correlation vs. causation

## Detailed Description of Work Performed
On Day 16, I moved from central tendency to variability and variable relationships. I learned how variance and standard deviation quantify how tightly or widely observations cluster around the mean, and how the Interquartile Range (IQR) measures spread cleanly on skewed data. I then studied correlation coefficients ranging from `-1` to `+1` and practiced interpreting correlation matrices safely without confusing correlation with causation.

## Practical Activities / Implementation
- Calculated range, IQR, variance, and standard deviation across numeric dataset columns in Pandas.
- Generated correlation matrices with `df.corr(numeric_only=True)` and plotted scatter plots for verification.
- Practiced identifying positively correlated, negatively correlated, and uncorrelated variable pairs.

## Tools and Technologies Used
- Python 3.x
- NumPy
- Pandas
- Seaborn
- Jupyter Notebook

## Key Learnings / Outcomes
- Recognized why two datasets with the exact same Mean can behave completely differently if their Standard Deviations differ.
- Learned how to interpret correlation strength (`-1` to `+1`) alongside visual scatter plots.
- Reinforced the principle that statistical correlation does not automatically prove cause and effect.
