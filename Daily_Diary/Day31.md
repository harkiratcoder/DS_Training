# Day 31 – Introduction to Classification and Its Real-World Applications

## Objective of the Day
To understand Supervised Classification and how it differs from Regression using practical examples.

## Topics Covered
- What Classification is: assigning records into predefined categories or classes
- Binary classification (2 classes) vs. Multi-class classification (3+ classes)
- Everyday examples: email spam detection, lead conversion, and patient stay categories
- Overview of basic classifiers such as Logistic Regression and Decision Trees

## Detailed Description of Work Performed
On Day 31, I moved from predicting continuous numbers to predicting discrete categories via Classification. I studied the difference between binary tasks (such as Yes/No lead conversion) and multi-class tasks (where an observation belongs to one of several categories). I also learned the basic intuition behind Decision Trees—which make sequential yes/no splits on features—and Logistic Regression for category probabilities.

## Practical Activities / Implementation
- Identified binary vs. multi-class target columns across sample practice datasets.
- Checked class counts with `.value_counts()` to observe balanced vs. imbalanced category distributions.
- Reviewed a simple Decision Tree rule diagram to see how feature conditions lead to a class label.

## Tools and Technologies Used
- Python 3.x
- Pandas
- Jupyter Notebook

## Key Learnings / Outcomes
- Clarified when a problem calls for Classification instead of Regression.
- Understood the concept of binary versus multi-class categorical targets.
- Learned the intuitive decision-making idea behind basic classification models.
