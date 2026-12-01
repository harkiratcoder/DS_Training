# Day 41 – Introduction to StayWise, Problem Identification and Project Objectives

## Objective of the Day
To define the problem statement, scope, and system architecture for the StayWise Capstone Project.

## Topics Covered
- Introduction to **StayWise – Patient Stay Prediction & Hospital Analytics Platform**
- Operational challenge: estimating inpatient length of stay for bed allocation and capacity planning
- Target formulation: 11 discrete stay duration brackets (`0-10 Days` up to `More than 100 Days`)
- Planning the end-to-end project layout (`data/`, `notebooks/`, `models/`, `backend/`, `frontend/`)

## Detailed Description of Work Performed
On Day 41, I began the final Capstone Project phase by defining the scope and objectives of **StayWise – Patient Stay Prediction & Hospital Analytics Platform**. Hospitals face operational bottlenecks when bed turnover and discharge timelines are unpredictable. StayWise addresses this for capacity planning—not clinical diagnosis—by pairing a machine learning stay-bracket predictor with an interactive historical hospital analytics dashboard.

## Practical Activities / Implementation
- Outlined the full-stack project layout inside `Hospital_Patient_Analysis/` covering notebooks, trained artifacts, Flask backend, and React frontend.
- Defined the 11 standardized stay categories (`0` = `0-10 Days` through `10` = `More than 100 Days`).
- Identified the 11 admission-time patient and hospital input fields required for inference.

## Tools and Technologies Used
- Python 3.x
- Flask
- React
- TypeScript
- Git / GitHub

## Key Learnings / Outcomes
- Translated a real-world hospital operations challenge into clear technical objectives.
- Established clear boundaries stating that StayWise supports capacity planning rather than clinical decisions.
