"""
StayWise Analytics Engine
Provides real aggregated statistics, cross-tabulations, and filter queries
derived directly from the 318,438 records in cleaned_train_data.csv.
"""

import os
import pandas as pd
import numpy as np
from typing import Dict, Any, Optional

STAY_ORDER = [
    "0-10",
    "11-20",
    "21-30",
    "31-40",
    "41-50",
    "51-60",
    "61-70",
    "71-80",
    "81-90",
    "91-100",
    "More than 100 Days",
]

AGE_ORDER = [
    "0-10",
    "11-20",
    "21-30",
    "31-40",
    "41-50",
    "51-60",
    "61-70",
    "71-80",
    "81-90",
    "91-100",
]

SEVERITY_ORDER = ["Minor", "Moderate", "Extreme"]
ADMISSION_ORDER = ["Emergency", "Trauma", "Urgent"]

# Approximate midpoints for length of stay estimation
# Clearly documented as midpoint approximations since exact discharge dates are unrecorded in this dataset
STAY_MIDPOINTS = {
    "0-10": 5.0,
    "11-20": 15.0,
    "21-30": 25.0,
    "31-40": 35.0,
    "41-50": 45.0,
    "51-60": 55.0,
    "61-70": 65.0,
    "71-80": 75.0,
    "81-90": 85.0,
    "91-100": 95.0,
    "More than 100 Days": 115.0,
}


class AnalyticsEngine:
    def __init__(self, data_path: str):
        self.data_path = data_path
        self.df: Optional[pd.DataFrame] = None
        self.total_cohort_records = 0
        self.cached_baseline: Optional[Dict[str, Any]] = None
        self.filter_options: Dict[str, Any] = {}
        self._load_data()

    def _load_data(self):
        if not os.path.exists(self.data_path):
            raise FileNotFoundError(f"Analytics dataset not found at: {self.data_path}")

        print(f"Loading analytics dataset from {self.data_path}...")
        self.df = pd.read_csv(self.data_path)
        self.total_cohort_records = len(self.df)
        print(f"Loaded {self.total_cohort_records:,} historical records for analytics.")

        # Ensure column types
        self.df["Hospital_code"] = self.df["Hospital_code"].astype(int)
        self.df["Stay"] = self.df["Stay"].astype(str)
        self.df["Department"] = self.df["Department"].astype(str)
        self.df["Severity of Illness"] = self.df["Severity of Illness"].astype(str)
        self.df["Age"] = self.df["Age"].astype(str)
        self.df["Type of Admission"] = self.df["Type of Admission"].astype(str)
        self.df["Ward_Type"] = self.df["Ward_Type"].astype(str)

        # Build available filter options
        self.filter_options = {
            "hospitals": sorted([int(h) for h in self.df["Hospital_code"].unique()]),
            "departments": sorted([str(d) for d in self.df["Department"].unique()]),
            "severities": [s for s in SEVERITY_ORDER if s in self.df["Severity of Illness"].values],
            "ageGroups": [a for a in AGE_ORDER if a in self.df["Age"].values],
            "admissionTypes": [a for a in ADMISSION_ORDER if a in self.df["Type of Admission"].values],
            "wardTypes": sorted([str(w) for w in self.df["Ward_Type"].unique()]),
            "stayCategories": STAY_ORDER,
        }

        # Pre-compute baseline aggregations
        self.cached_baseline = self.compute_aggregations(self.df, active_filters={})
        print("Cached analytics baseline aggregations ready.")

    def filter_dataframe(self, filters: Dict[str, Any]) -> pd.DataFrame:
        if not filters:
            return self.df

        sub_df = self.df

        # Hospital filter
        hosp = filters.get("hospitalCode") or filters.get("hospital_code")
        if hosp is not None and str(hosp).strip() != "" and str(hosp).lower() != "all":
            try:
                sub_df = sub_df[sub_df["Hospital_code"] == int(hosp)]
            except ValueError:
                pass

        # Department filter
        dept = filters.get("department")
        if dept and str(dept).strip() != "" and str(dept).lower() != "all":
            sub_df = sub_df[sub_df["Department"].str.lower() == str(dept).strip().lower()]

        # Severity filter
        sev = filters.get("severity") or filters.get("severityOfIllness")
        if sev and str(sev).strip() != "" and str(sev).lower() != "all":
            sub_df = sub_df[sub_df["Severity of Illness"].str.lower() == str(sev).strip().lower()]

        # Age group filter
        age = filters.get("ageGroup") or filters.get("age")
        if age and str(age).strip() != "" and str(age).lower() != "all":
            sub_df = sub_df[sub_df["Age"] == str(age).strip()]

        # Admission type filter
        adm = filters.get("admissionType") or filters.get("typeOfAdmission")
        if adm and str(adm).strip() != "" and str(adm).lower() != "all":
            sub_df = sub_df[sub_df["Type of Admission"].str.lower() == str(adm).strip().lower()]

        # Ward type filter
        ward = filters.get("wardType") or filters.get("ward_type")
        if ward and str(ward).strip() != "" and str(ward).lower() != "all":
            sub_df = sub_df[sub_df["Ward_Type"].str.upper() == str(ward).strip().upper()]

        # Stay category filter
        stay = filters.get("stayCategory") or filters.get("stay")
        if stay and str(stay).strip() != "" and str(stay).lower() != "all":
            sub_df = sub_df[sub_df["Stay"] == str(stay).strip()]

        return sub_df

    def compute_aggregations(self, sub_df: pd.DataFrame, active_filters: Dict[str, Any]) -> Dict[str, Any]:
        count = len(sub_df)

        if count == 0:
            return {
                "success": True,
                "kpis": {
                    "totalRecords": 0,
                    "percentageOfTotal": 0.0,
                    "totalCohortRecords": self.total_cohort_records,
                    "totalHospitals": 0,
                    "totalDepartments": 0,
                    "totalStayCategories": 0,
                    "approximateAvgStayDays": 0.0,
                    "avgAdmissionDeposit": 0.0,
                    "avgVisitors": 0.0,
                },
                "activeFilters": active_filters,
                "stayDistribution": [{"category": cat, "count": 0, "percentage": 0.0} for cat in STAY_ORDER],
                "departmentAnalysis": [],
                "hospitalAnalysis": [],
                "severityAnalysis": [],
                "ageGroupAnalysis": [],
                "admissionTypeAnalysis": [],
                "wardTypeAnalysis": [],
                "filterOptions": self.filter_options,
                "isCohortSubset": True,
            }

        # 1. Stay Distribution (Canonical Order)
        stay_counts = sub_df["Stay"].value_counts().to_dict()
        stay_dist = []
        weighted_stay_sum = 0.0

        for cat in STAY_ORDER:
            c = int(stay_counts.get(cat, 0))
            pct = round((c / count) * 100, 2)
            stay_dist.append({
                "category": cat,
                "count": c,
                "percentage": pct,
            })
            weighted_stay_sum += c * STAY_MIDPOINTS.get(cat, 0.0)

        approx_avg_stay = round(weighted_stay_sum / count, 1)

        # 2. KPIs
        num_hospitals = int(sub_df["Hospital_code"].nunique())
        num_departments = int(sub_df["Department"].nunique())
        num_stay_cats = int(sub_df["Stay"].nunique())
        pct_of_total = round((count / self.total_cohort_records) * 100, 2)
        avg_deposit = round(float(sub_df["Admission_Deposit"].mean()), 2) if "Admission_Deposit" in sub_df.columns else 0.0
        avg_visitors = round(float(sub_df["Visitors with Patient"].mean()), 1) if "Visitors with Patient" in sub_df.columns else 0.0

        kpis = {
            "totalRecords": count,
            "percentageOfTotal": pct_of_total,
            "totalCohortRecords": self.total_cohort_records,
            "totalHospitals": num_hospitals,
            "totalDepartments": num_departments,
            "totalStayCategories": num_stay_cats,
            "approximateAvgStayDays": approx_avg_stay,
            "avgAdmissionDeposit": avg_deposit,
            "avgVisitors": avg_visitors,
        }

        # 3. Department Analysis
        dept_analysis = []
        if num_departments > 0:
            dept_crosstab = pd.crosstab(sub_df["Department"], sub_df["Stay"])
            for dept_name, row in dept_crosstab.iterrows():
                dept_total = int(row.sum())
                breakdown = {cat: int(row.get(cat, 0)) for cat in STAY_ORDER}
                proportions = {cat: round((breakdown[cat] / dept_total) * 100, 2) if dept_total > 0 else 0.0 for cat in STAY_ORDER}
                dept_analysis.append({
                    "department": str(dept_name),
                    "total": dept_total,
                    "percentage": round((dept_total / count) * 100, 2),
                    "stayBreakdown": breakdown,
                    "proportions": proportions,
                })
            dept_analysis.sort(key=lambda d: d["total"], reverse=True)

        # 4. Hospital Analysis
        hospital_analysis = []
        if num_hospitals > 0:
            hosp_crosstab = pd.crosstab(sub_df["Hospital_code"], sub_df["Stay"])
            for h_code, row in hosp_crosstab.iterrows():
                h_total = int(row.sum())
                breakdown = {cat: int(row.get(cat, 0)) for cat in STAY_ORDER}
                hospital_analysis.append({
                    "hospitalCode": int(h_code),
                    "total": h_total,
                    "percentage": round((h_total / count) * 100, 2),
                    "stayBreakdown": breakdown,
                })
            hospital_analysis.sort(key=lambda h: h["total"], reverse=True)

        # 5. Severity Analysis
        severity_analysis = []
        sev_crosstab = pd.crosstab(sub_df["Severity of Illness"], sub_df["Stay"])
        for sev in SEVERITY_ORDER:
            if sev in sev_crosstab.index:
                row = sev_crosstab.loc[sev]
                sev_total = int(row.sum())
                breakdown = {cat: int(row.get(cat, 0)) for cat in STAY_ORDER}
                proportions = {cat: round((breakdown[cat] / sev_total) * 100, 2) if sev_total > 0 else 0.0 for cat in STAY_ORDER}
                severity_analysis.append({
                    "severity": sev,
                    "total": sev_total,
                    "percentage": round((sev_total / count) * 100, 2),
                    "stayBreakdown": breakdown,
                    "proportions": proportions,
                })

        # 6. Age Group Analysis
        age_analysis = []
        age_crosstab = pd.crosstab(sub_df["Age"], sub_df["Stay"])
        for age_grp in AGE_ORDER:
            if age_grp in age_crosstab.index:
                row = age_crosstab.loc[age_grp]
                age_total = int(row.sum())
                breakdown = {cat: int(row.get(cat, 0)) for cat in STAY_ORDER}
                proportions = {cat: round((breakdown[cat] / age_total) * 100, 2) if age_total > 0 else 0.0 for cat in STAY_ORDER}
                age_analysis.append({
                    "ageGroup": age_grp,
                    "total": age_total,
                    "percentage": round((age_total / count) * 100, 2),
                    "stayBreakdown": breakdown,
                    "proportions": proportions,
                })

        # 7. Admission Type Analysis
        admission_analysis = []
        adm_crosstab = pd.crosstab(sub_df["Type of Admission"], sub_df["Stay"])
        for adm in ADMISSION_ORDER:
            if adm in adm_crosstab.index:
                row = adm_crosstab.loc[adm]
                adm_total = int(row.sum())
                breakdown = {cat: int(row.get(cat, 0)) for cat in STAY_ORDER}
                proportions = {cat: round((breakdown[cat] / adm_total) * 100, 2) if adm_total > 0 else 0.0 for cat in STAY_ORDER}
                admission_analysis.append({
                    "admissionType": adm,
                    "total": adm_total,
                    "percentage": round((adm_total / count) * 100, 2),
                    "stayBreakdown": breakdown,
                    "proportions": proportions,
                })

        # 8. Ward Type Analysis
        ward_analysis = []
        ward_crosstab = pd.crosstab(sub_df["Ward_Type"], sub_df["Stay"])
        for ward in sorted(ward_crosstab.index):
            row = ward_crosstab.loc[ward]
            w_total = int(row.sum())
            breakdown = {cat: int(row.get(cat, 0)) for cat in STAY_ORDER}
            ward_analysis.append({
                "wardType": str(ward),
                "total": w_total,
                "percentage": round((w_total / count) * 100, 2),
                "stayBreakdown": breakdown,
            })
        ward_analysis.sort(key=lambda w: w["total"], reverse=True)

        return {
            "success": True,
            "kpis": kpis,
            "activeFilters": active_filters,
            "stayDistribution": stay_dist,
            "departmentAnalysis": dept_analysis,
            "hospitalAnalysis": hospital_analysis,
            "severityAnalysis": severity_analysis,
            "ageGroupAnalysis": age_analysis,
            "admissionTypeAnalysis": admission_analysis,
            "wardTypeAnalysis": ward_analysis,
            "filterOptions": self.filter_options,
            "isCohortSubset": count < self.total_cohort_records,
        }

    def query(self, filters: Dict[str, Any]) -> Dict[str, Any]:
        has_active_filter = any(
            v is not None and str(v).strip() != "" and str(v).lower() != "all"
            for v in filters.values()
        )

        if not has_active_filter and self.cached_baseline is not None:
            return self.cached_baseline

        sub_df = self.filter_dataframe(filters)
        return self.compute_aggregations(sub_df, active_filters=filters)
