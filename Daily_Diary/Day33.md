# Day 33 – Introduction to Clustering and Customer Segmentation

## Objective of the Day
To learn the basic concept of Unsupervised Clustering and how K-Means groups similar data points.

## Topics Covered
- Clustering as an Unsupervised Learning task (no target labels)
- Basic idea behind K-Means: grouping nearby points around cluster centers
- Real-world use case: basic Customer Segmentation (grouping buyers by behavior)
- Running a simple `KMeans` demonstration in Scikit-learn

## Detailed Description of Work Performed
On Day 33, I was introduced to Clustering as an example of Unsupervised Learning. Unlike Regression and Classification, clustering works without pre-existing answer labels by discovering natural groupings among records. I studied the simple intuition of K-Means—choosing `k` groups and placing points with the nearest cluster center—and saw how businesses group customers with similar spending or visit patterns.

## Practical Activities / Implementation
- Loaded a small two-feature customer sample dataset (e.g., income and spending score).
- Applied `sklearn.cluster.KMeans(n_clusters=3)` using `.fit_predict()` in a notebook demo.
- Plotted the resulting colored clusters on a scatter plot in Matplotlib to inspect the groups visually.

## Tools and Technologies Used
- Python 3.x
- Scikit-learn
- Pandas
- Matplotlib
- Jupyter Notebook

## Key Learnings / Outcomes
- Understood how K-Means organizes unlabeled data into distinct groups based on similarity.
- Saw how visual scatter plots make cluster assignments easy to interpret for customer segmentation.
- Reinforced the contrast between supervised prediction and unsupervised pattern grouping.
