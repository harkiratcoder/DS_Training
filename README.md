# 📊 Data Science & AI Internship

> A comprehensive 45-day Data Science & Artificial Intelligence Internship focused on Python, data analysis, SQL, Machine Learning, AI Automation, and real-world project development.

![Python](https://img.shields.io/badge/Python-3.x-blue?logo=python)
![NumPy](https://img.shields.io/badge/NumPy-Library-blue)
![Pandas](https://img.shields.io/badge/Pandas-Library-purple)
![SQL](https://img.shields.io/badge/SQL-Database-orange)
![Machine Learning](https://img.shields.io/badge/Machine-Learning-green)
![Power BI](https://img.shields.io/badge/Power%20BI-Dashboard-yellow)
![Status](https://img.shields.io/badge/Status-Completed-brightgreen)

---

## 📖 About

This repository documents my work and learning journey throughout the **45-Day Data Science & AI Internship**.

It contains:

- Daily training reports
- Practice notebooks
- Data analysis exercises
- SQL practice
- Machine Learning experiments
- Feature engineering
- Model training and evaluation
- AI automation work
- Assignments
- End-to-end project development

The training covers the complete data science workflow — from Python programming and data preprocessing to machine learning, automation, application development, and deployment.

---

# 🛠️ Technologies & Tools

### Programming & Data Analysis
- Python
- NumPy
- Pandas
- Matplotlib
- Seaborn

### Databases
- SQL
- Database Management

### Machine Learning
- Scikit-learn
- XGBoost
- Regression
- Classification
- Clustering
- Feature Engineering
- Hyperparameter Tuning
- Model Evaluation

### AI & Automation
- Python Automation
- APIs
- n8n
- Make
- AI Agents

### Development & Deployment
- React
- TypeScript
- Vite
- Flask
- Git
- GitHub
- Vercel
- Render

### Business Intelligence
- Power BI
- Tableau

---

# 📚 Internship Curriculum

## 🔹 Phase 1 – Python for Data Analysis

- Python Fundamentals
- Variables & Data Types
- Loops
- Functions
- NumPy Arrays
- Mathematical Operations
- Pandas DataFrames
- CSV & Excel Handling
- Data Filtering
- Data Cleaning
- Missing Values
- Duplicate Handling

---

## 🔹 Phase 2 – Data Visualization & Statistics

- Exploratory Data Analysis (EDA)
- Matplotlib
- Seaborn
- Mean
- Median
- Mode
- Standard Deviation
- Correlation
- Probability
- Customer Behaviour Analysis

---

## 🔹 Phase 3 – SQL & Database Management

- SELECT
- WHERE
- JOIN
- GROUP BY
- HAVING
- CRM Data Extraction

---

## 🔹 Phase 4 – Machine Learning

- Linear Regression
- Sales Forecasting
- Classification
- Lead Scoring
- Clustering
- Customer Segmentation
- Accuracy
- Precision
- Recall
- Model Evaluation

---

## 🔹 Phase 5 – AI Automation

- Python Automation
- n8n
- Make
- API Integration
- AI Agents

---

## 🔹 Phase 6 – Project Development

- Problem Identification
- Dataset Understanding
- Data Preprocessing
- Exploratory Data Analysis
- Feature Engineering
- Model Training
- Model Comparison
- Hyperparameter Tuning
- Model Serialization
- Backend API Development
- Frontend Development
- API Integration
- Cloud Deployment

---

## 📓 45-Day Daily Diary (`Daily_Diary/`)

All 45 daily internship reports are organized sequentially in [`Daily_Diary/`](Daily_Diary):

| Phase | Days | Focus Area |
|---|---|---|
| Phase 1 | [Day 1](Daily_Diary/Day1.md) – [Day 10](Daily_Diary/Day10.md) | Python for Data Analysis (Basics, NumPy, Pandas, Filtering & Cleaning) |
| Phase 2 | [Day 11](Daily_Diary/Day11.md) – [Day 18](Daily_Diary/Day18.md) | Data Visualization & Statistics (EDA, Matplotlib, Seaborn, Statistics & Customer Insights) |
| Phase 3 | [Day 19](Daily_Diary/Day19.md) – [Day 25](Daily_Diary/Day25.md) | SQL & Database Management (`SELECT`, `WHERE`, Aggregates, `GROUP BY`, Joins & CRM Queries) |
| Phase 4 | [Day 26](Daily_Diary/Day26.md) – [Day 35](Daily_Diary/Day35.md) | Introduction to Machine Learning (Supervised/Unsupervised Basics, Regression, Classification, Clustering & Evaluation) |
| Phase 5 | [Day 36](Daily_Diary/Day36.md) – [Day 40](Daily_Diary/Day40.md) | Basic Introduction to AI Automation (Automation Awareness, Python Scripts, n8n/Make Overview, APIs & AI Agents) |
| Phase 6 | [Day 41](Daily_Diary/Day41.md) – [Day 45](Daily_Diary/Day45.md) | Capstone Project: **StayWise – Patient Stay Prediction & Hospital Analytics Platform** |

---

# 🏥 Major Project

## StayWise – Patient Stay Prediction & Hospital Analytics Platform

An end-to-end machine learning and healthcare flow analytics application designed to predict a patient's expected hospital stay category (across 11 duration brackets) and analyze 318,438 historical admissions.

### Key Features

- Interactive Overview & Dataset summary dashboard
- Individual Patient Stay Prediction (11-field intake form with XGBoost inference)
- High-throughput Bulk CSV Prediction (up to 500 records per batch with CSV export)
- Interactive Stay Analytics dashboard with multi-dimensional Plotly charts and cohort filtering
- Persistent SQLite Prediction History with detailed input inspection modal and PDF report export
- Model Evaluation & Diagnostics view comparing XGBoost against majority-class baseline
- Light Mode (default) and Dark Mode theme support
- REST API integration & cloud deployment (Vercel & Render)

### Technology Stack

**Frontend**
- React
- TypeScript
- Vite
- Tailwind CSS

**Backend**
- Python
- Flask
- Flask-CORS
- Gunicorn

**Machine Learning**
- Pandas
- NumPy
- Scikit-learn
- XGBoost
- Joblib

**Deployment**
- Vercel
- Render

### Architecture

```text
                    User
                     │
                     ▼
             React / Vite Frontend
                     │
                     ▼
                   Vercel
                     │
                REST API
                     │
                     ▼
              Flask Backend
                     │
                     ▼
             Machine Learning
                  Model
                     │
                     ▼
          Patient Stay Prediction