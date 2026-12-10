import pandas as pd
import numpy as np
import re
from typing import Dict, Any, List, Optional

def is_identifier_column(series: pd.Series, col_name: str) -> bool:
    """Identifies whether a column is a unique record key, serial, or identifier."""
    name_clean = str(col_name).strip().lower()
    
    # Common identifier suffixes or exact names
    if re.search(r'(^|_)id$|code$|key$|ref$|^id$|uuid$|serial$|^no$', name_clean):
        return True
    
    # Non-numeric string columns where almost every single entry is unique (like BLD-0001)
    if series.dtype == 'object' or pd.api.types.is_string_dtype(series):
        if len(series) > 10 and (series.nunique() / len(series)) > 0.90:
            return True
            
    return False

def friendly_name(col: str) -> str:
    """Translates database column names into human-readable English phrases."""
    mapping = {
        'Building_ID': 'building identifier',
        'Building_Type': 'building type',
        'Floors': 'number of floors',
        'Built_Up_Area_Sqm': 'built-up floor area',
        'Plot_Area_Sqm': 'plot area',
        'Concrete_Strength_MPa': 'concrete compressive strength',
        'Steel_Used_Kg': 'steel consumption',
        'Cement_Bags': 'cement usage',
        'Bricks_Used': 'brick count',
        'Labour_Count': 'workforce headcount',
        'Construction_Days': 'construction duration',
        'Material_Cost_INR': 'material expenses',
        'Labour_Cost_INR': 'labor expenses',
        'Equipment_Cost_INR': 'equipment costs',
        'Planned_Cost_INR': 'planned budget',
        'Actual_Total_Cost_INR': 'actual construction cost',
        'Cost_Variance_Pct': 'cost variance percentage',
        'Completion_Pct': 'completion progress',
        'Delay_Days': 'construction delay',
        'Energy_Consumption_kWh': 'energy consumption',
        'Water_Consumption_Litres': 'water consumption',
        'Quality_Score_100': 'quality inspection score',
        'Safety_Incidents': 'safety incidents',
        'Inspection_Score_100': 'inspection rating',
        
        # General E-Commerce / SaaS / HR mappings
        'Order_ID': 'order number',
        'Customer_ID': 'customer ID',
        'Employee_ID': 'employee ID',
        'Sales': 'total sales revenue',
        'Profit': 'net profit',
        'Discount': 'discount rate',
        'Quantity': 'order quantity',
        'Monthly_Spend': 'monthly subscription spend',
        'Storage_Used_GB': 'storage usage',
        'Support_Tickets': 'support tickets',
        'Annual_Salary': 'annual salary',
        'Years_Experience': 'years of experience',
        'Weekly_Hours': 'weekly working hours',
    }
    if col in mapping:
        return mapping[col]
        
    # Generic cleanup
    clean = col.replace('_', ' ')
    clean = re.sub(r'\b(INR|USD|EUR|Kg|Sqm|kWh|Litres|Pct|Count)\b', '', clean, flags=re.I).strip()
    return clean.lower()

def classify_column(series: pd.Series, col_name: str = "") -> str:
    """Classifies a series into numeric, categorical, datetime, or id."""
    if is_identifier_column(series, col_name):
        return "id"
        
    if pd.api.types.is_numeric_dtype(series):
        if series.nunique() == 2 and series.dropna().isin([0, 1]).all():
            return "boolean"
        return "numeric"
    
    if pd.api.types.is_datetime64_any_dtype(series):
        return "datetime"
    
    if series.dtype == 'object' or pd.api.types.is_string_dtype(series):
        sample = series.dropna().head(15)
        if len(sample) > 0:
            try:
                converted = pd.to_datetime(sample, errors='coerce', format='mixed')
                if converted.notnull().mean() > 0.8:
                    return "datetime"
            except Exception:
                pass
        
        # Categorical only if reasonably low cardinality
        if series.nunique() <= 50:
            return "categorical"
        return "text"
        
    return "categorical"

def compute_dataset_summary(df: pd.DataFrame) -> Dict[str, Any]:
    """Generates beginner-friendly profiling, statistical modeling, and data quality check."""
    total_rows, total_cols = df.shape
    total_cells = total_rows * total_cols
    total_missing = int(df.isnull().sum().sum())
    missing_pct = round((total_missing / max(total_cells, 1)) * 100, 2)
    
    duplicate_rows = int(df.duplicated().sum())
    duplicate_pct = round((duplicate_rows / max(total_rows, 1)) * 100, 2)
    
    # Complete rows (100% filled, no missing values)
    complete_records = int(df.dropna().shape[0])
    complete_pct = round((complete_records / max(total_rows, 1)) * 100, 1)
    
    memory_usage_bytes = int(df.memory_usage(deep=True).sum())
    memory_str = f"{memory_usage_bytes / 1024:.1f} KB" if memory_usage_bytes < 1048576 else f"{memory_usage_bytes / 1048576:.2f} MB"
    
    columns_info = []
    numerical_cols = []
    categorical_cols = []
    datetime_cols = []
    identifier_cols = []
    
    col_stats = {}
    
    for col in df.columns:
        series = df[col]
        if isinstance(series, pd.DataFrame):
            series = series.iloc[:, 0]
            
        is_id = is_identifier_column(series, str(col))
        col_type = classify_column(series, str(col))
        null_count = int(series.isnull().sum())
        null_pct = round((null_count / max(total_rows, 1)) * 100, 2)
        unique_count = int(series.nunique())
        
        sample_vals = []
        for x in series.dropna().head(3).tolist():
            sample_vals.append(str(x) if pd.notnull(x) else None)
                
        col_meta = {
            "name": str(col),
            "friendly_name": friendly_name(str(col)),
            "type": col_type,
            "is_identifier": is_id,
            "raw_dtype": str(series.dtype),
            "missing_count": null_count,
            "missing_pct": null_pct,
            "unique_count": unique_count,
            "sample_values": sample_vals
        }
        columns_info.append(col_meta)
        
        if is_id:
            identifier_cols.append(col)
            col_stats[col] = {
                "unique_count": unique_count,
                "is_identifier": True,
                "note": "Unique record identifier (not suitable for arithmetic summation or averaging)"
            }
        elif col_type in ["numeric", "boolean"]:
            numerical_cols.append(col)
            valid_num = pd.to_numeric(series.dropna(), errors='coerce').dropna()
            if len(valid_num) > 0:
                mean_val = float(valid_num.mean()) if pd.notnull(valid_num.mean()) else 0.0
                std_val = float(valid_num.std()) if len(valid_num) > 1 and pd.notnull(valid_num.std()) else 0.0
                median_val = float(valid_num.median()) if pd.notnull(valid_num.median()) else 0.0
                min_val = float(valid_num.min()) if pd.notnull(valid_num.min()) else 0.0
                max_val = float(valid_num.max()) if pd.notnull(valid_num.max()) else 0.0
                q25 = float(valid_num.quantile(0.25)) if pd.notnull(valid_num.quantile(0.25)) else 0.0
                q75 = float(valid_num.quantile(0.75)) if pd.notnull(valid_num.quantile(0.75)) else 0.0
                iqr = q75 - q25
                outliers_count = int(((valid_num < (q25 - 1.5 * iqr)) | (valid_num > (q75 + 1.5 * iqr))).sum())
                
                skew_val = 0.0
                if len(valid_num) > 2:
                    raw_skew = valid_num.skew()
                    if pd.notnull(raw_skew) and not np.isnan(raw_skew) and not np.isinf(raw_skew):
                        skew_val = float(raw_skew)
                
                mode_series = valid_num.mode()
                mode_val = float(mode_series.iloc[0]) if len(mode_series) > 0 and pd.notnull(mode_series.iloc[0]) else mean_val
                sum_val = float(valid_num.sum()) if pd.notnull(valid_num.sum()) else 0.0
                
                col_stats[col] = {
                    "count": int(len(valid_num)),
                    "mean": round(mean_val, 2),
                    "std": round(std_val, 2),
                    "median": round(median_val, 2),
                    "mode": round(mode_val, 2),
                    "min": round(min_val, 2),
                    "max": round(max_val, 2),
                    "q25": round(q25, 2),
                    "q75": round(q75, 2),
                    "iqr": round(iqr, 2),
                    "outliers_count": outliers_count,
                    "skewness": round(skew_val, 2),
                    "sum": round(sum_val, 2)
                }
            else:
                col_stats[col] = {
                    "count": 0, "mean": 0.0, "std": 0.0, "median": 0.0,
                    "mode": None, "min": 0.0, "max": 0.0, "q25": 0.0, "q75": 0.0,
                    "iqr": 0.0, "outliers_count": 0, "skewness": 0.0, "sum": 0.0
                }
        elif col_type == "categorical":
            categorical_cols.append(col)
            val_counts = series.value_counts(dropna=True).head(8)
            top_distribution = []
            for k, v in val_counts.items():
                top_distribution.append({
                    "label": str(k),
                    "count": int(v),
                    "pct": round((v / max(len(series.dropna()), 1)) * 100, 1)
                })
            col_stats[col] = {
                "unique_count": unique_count,
                "top_distribution": top_distribution,
                "mode": str(val_counts.index[0]) if len(val_counts) > 0 else None
            }
        elif col_type == "datetime":
            datetime_cols.append(col)
            try:
                dt_series = pd.to_datetime(series.dropna(), errors='coerce').dropna()
                if len(dt_series) > 0:
                    col_stats[col] = {
                        "min_date": dt_series.min().strftime('%Y-%m-%d %H:%M:%S'),
                        "max_date": dt_series.max().strftime('%Y-%m-%d %H:%M:%S'),
                        "days_span": int((dt_series.max() - dt_series.min()).days)
                    }
            except Exception:
                pass

    # Correlation Matrix calculation for true numeric columns (strictly excluding IDs)
    correlation_data = {}
    if len(numerical_cols) >= 2:
        num_df = df[numerical_cols].apply(pd.to_numeric, errors='coerce')
        corr_matrix = num_df.corr(method='pearson').fillna(0).round(3)
        correlation_data = {
            "columns": numerical_cols,
            "friendly_columns": [friendly_name(c) for c in numerical_cols],
            "matrix": [[float(corr_matrix.loc[r, c]) for c in numerical_cols] for r in numerical_cols]
        }
        
    # Data Quality Assessment with Simple Beginner Metrics
    quality_score = 100
    quality_issues = []
    
    if missing_pct > 10:
        quality_score -= min(30, int(missing_pct * 0.8))
        quality_issues.append({
            "severity": "high" if missing_pct > 25 else "medium",
            "type": "Missing Values",
            "description": f"Dataset has {total_missing:,} empty cells ({missing_pct}% of all data cells).",
            "recommendation": "Fill in missing values using the average/median or filter out rows with blank data."
        })
    elif missing_pct > 0:
        quality_score -= 5
        quality_issues.append({
            "severity": "low",
            "type": "Minor Missing Values",
            "description": f"{total_missing:,} empty cells detected ({missing_pct}%).",
            "recommendation": "Review incomplete rows before creating charts dependent on those variables."
        })
        
    if duplicate_rows > 0:
        deduction = min(20, int(duplicate_pct * 1.5) + 5)
        quality_score -= deduction
        quality_issues.append({
            "severity": "medium" if duplicate_pct > 5 else "low",
            "type": "Duplicate Rows",
            "description": f"Found {duplicate_rows:,} identical duplicate rows ({duplicate_pct}%).",
            "recommendation": "Remove duplicate entries so projects and records are not double-counted."
        })
        
    quality_score = max(20, min(100, quality_score))
    health_status = "Excellent (100% Complete)" if (total_missing == 0 and duplicate_rows == 0) else ("Good" if (missing_pct < 5 and duplicate_pct < 5) else "Needs Review")

    # Generate Plain-English, Beginner-Understandable Insights
    insights = generate_insights(df, columns_info, col_stats, correlation_data, total_rows)

    return {
        "overview": {
            "total_records": total_rows,
            "total_records_desc": "Total observations or project records in this dataset.",
            "missing_values": total_missing,
            "missing_values_desc": "Number of empty or unrecorded cells in the dataset.",
            "duplicate_records": duplicate_rows,
            "duplicate_records_desc": "Identical rows that could cause double-counting.",
            "complete_records": complete_records,
            "complete_records_pct": complete_pct,
            "complete_records_desc": "Rows where 100% of variables have valid, complete data.",
            "total_rows": total_rows,
            "total_columns": total_cols,
            "total_cells": total_cells,
            "total_missing": total_missing,
            "missing_pct": missing_pct,
            "duplicate_rows": duplicate_rows,
            "duplicate_pct": duplicate_pct,
            "memory_usage": memory_str,
            "quality_score": quality_score,
            "health_status": health_status
        },
        "columns": columns_info,
        "numerical_columns": numerical_cols,
        "categorical_columns": categorical_cols,
        "datetime_columns": datetime_cols,
        "identifier_columns": identifier_cols,
        "statistics": col_stats,
        "correlation": correlation_data,
        "quality_issues": quality_issues,
        "insights": insights
    }

def explain_correlation_plain_english(col_a: str, col_b: str, r: float) -> Dict[str, Any]:
    """Explains correlation in clear, intuitive, beginner-friendly terms with causation warning."""
    na = friendly_name(col_a)
    nb = friendly_name(col_b)
    pair_set = {col_a, col_b}
    
    # Context-specific plain-English sentences
    if pair_set == {'Built_Up_Area_Sqm', 'Construction_Days'}:
        explanation = "Buildings with larger floor areas generally require more construction days."
    elif pair_set == {'Planned_Cost_INR', 'Actual_Total_Cost_INR'}:
        explanation = "Projects with higher planned budgets consistently result in higher actual construction costs."
    elif pair_set == {'Material_Cost_INR', 'Actual_Total_Cost_INR'}:
        explanation = "Material expenses represent the primary driver of actual total construction costs."
    elif pair_set == {'Built_Up_Area_Sqm', 'Actual_Total_Cost_INR'}:
        explanation = "Buildings with larger floor areas require substantially greater total construction investment."
    elif pair_set == {'Floors', 'Construction_Days'}:
        explanation = "Buildings with more floors generally take significantly more days to build."
    elif pair_set == {'Delay_Days', 'Cost_Variance_Pct'}:
        explanation = "Projects experiencing longer schedule delays tend to incur higher budget cost variances."
    elif pair_set == {'Steel_Used_Kg', 'Built_Up_Area_Sqm'}:
        explanation = "Buildings with larger built-up areas consume proportionally more steel materials."
    elif pair_set == {'Sales', 'Profit'}:
        explanation = "Higher sales volume generally yields higher net profit across product categories."
    elif pair_set == {'Discount', 'Profit'}:
        explanation = "Higher promotional discount rates generally reduce profit margins."
    elif pair_set == {'Years_Experience', 'Annual_Salary'}:
        explanation = "Employees with more years of experience generally earn higher compensation."
    elif r >= 0.7:
        explanation = f"As {na} increases, {nb} strongly tends to increase as well."
    elif 0.35 <= r < 0.7:
        explanation = f"Higher {na} moderately corresponds with higher {nb}."
    elif -0.35 < r < 0.35:
        explanation = f"{na.capitalize()} and {nb} show little to no direct linear connection."
    elif -0.7 < r <= -0.35:
        explanation = f"Higher {na} tends to be accompanied by somewhat lower {nb}."
    else:
        explanation = f"Increases in {na} are strongly associated with decreases in {nb}."

    # Simple, clear labels
    if r >= 0.7:
        strength_label = "Strong Positive"
        level = "positive"
    elif 0.35 <= r < 0.7:
        strength_label = "Weak Positive"
        level = "info"
    elif -0.35 < r < 0.35:
        strength_label = "No Clear Relationship"
        level = "info"
    elif -0.7 < r <= -0.35:
        strength_label = "Weak Negative"
        level = "warning"
    else:
        strength_label = "Strong Negative"
        level = "danger"

    return {
        "title": explanation,
        "strength_label": strength_label,
        "plain_explanation": f"{strength_label} relationship between {na} and {nb}. {explanation}",
        "causation_warning": "Important: Correlation does not prove causation. While these two metrics move together, one does not necessarily cause the other — a third factor (like building scale or project scope) may be driving both.",
        "exact_r": round(r, 3),
        "level": level
    }

def generate_insights(df: pd.DataFrame, columns_info: List[Dict], col_stats: Dict, correlation_data: Dict, total_rows: int) -> List[Dict[str, Any]]:
    """Synthesizes factual, data-grounded business & statistical insights in plain English."""
    insights = []

    # 1. Plain English Correlation Insights (strictly avoiding identifiers)
    if correlation_data and "columns" in correlation_data and "matrix" in correlation_data:
        cols = correlation_data["columns"]
        matrix = correlation_data["matrix"]
        found_corr = []
        for i in range(len(cols)):
            for j in range(i + 1, len(cols)):
                r = matrix[i][j]
                if abs(r) >= 0.50:
                    found_corr.append((cols[i], cols[j], r))
        
        found_corr.sort(key=lambda x: abs(x[2]), reverse=True)
        for col_a, col_b, r in found_corr[:4]:
            exp = explain_correlation_plain_english(col_a, col_b, r)
            insights.append({
                "type": "correlation",
                "badge": exp["strength_label"],
                "title": exp["title"],
                "description": exp["plain_explanation"],
                "causation_warning": exp["causation_warning"],
                "details": {
                    "variable_1": col_a,
                    "variable_2": col_b,
                    "exact_r": exp["exact_r"],
                    "sample_size": total_rows
                },
                "metric": exp["strength_label"],
                "level": exp["level"]
            })

    # 2. Dominant Category Insights
    for col_info in columns_info:
        if col_info["type"] == "categorical" and not col_info.get("is_identifier"):
            col_name = col_info["name"]
            stats = col_stats.get(col_name, {})
            dist = stats.get("top_distribution", [])
            if dist and len(dist) > 0:
                top_item = dist[0]
                if top_item["pct"] >= 40:
                    fn = friendly_name(col_name)
                    insights.append({
                        "type": "distribution",
                        "badge": "Top Category",
                        "title": f"'{top_item['label']}' makes up the largest share of {fn}",
                        "description": f"The '{top_item['label']}' group accounts for {top_item['pct']}% of records ({top_item['count']:,} out of {total_rows:,}), making it the most frequent classification.",
                        "metric": f"{top_item['pct']}% of total",
                        "level": "info"
                    })
                    break

    # 3. Numeric Spread & Central Metric Insight
    for col_name, stats in col_stats.items():
        if "skewness" in stats and "mean" in stats:
            skew = stats["skewness"]
            if abs(skew) > 1.2:
                fn = friendly_name(col_name)
                skew_desc = "has a few unusually large values pulling up the average" if skew > 0 else "has a few unusually low values pulling down the average"
                insights.append({
                    "type": "statistical",
                    "badge": "Typical Value",
                    "title": f"Typical {fn} is around {stats['median']:,}",
                    "description": f"Because {fn} {skew_desc}, the median value ({stats['median']:,}) is a more realistic measure of typical projects than the arithmetic average ({stats['mean']:,}).",
                    "details": {
                        "median": stats["median"],
                        "average": stats["mean"],
                        "skewness": skew
                    },
                    "metric": f"Median: {stats['median']:,}",
                    "level": "info"
                })
                break

    # 4. Outlier Impact Insight
    top_outlier_col = None
    max_outlier_rate = 0.0
    for col_name, stats in col_stats.items():
        if "outliers_count" in stats and stats.get("count", 0) > 0:
            rate = stats["outliers_count"] / stats["count"]
            if rate > max_outlier_rate and stats["outliers_count"] > 0:
                max_outlier_rate = rate
                top_outlier_col = (col_name, stats["outliers_count"], round(rate * 100, 1))
                
    if top_outlier_col and top_outlier_col[2] >= 2.0:
        fn = friendly_name(top_outlier_col[0])
        insights.append({
            "type": "outlier",
            "badge": "Unusual Values",
            "title": f"Unusual values found in {fn}",
            "description": f"{top_outlier_col[1]:,} projects ({top_outlier_col[2]}% of records) have {fn} noticeably higher or lower than the rest. These represent specialized large-scale buildings or unique exceptions.",
            "details": {
                "outlier_count": top_outlier_col[1],
                "percentage": top_outlier_col[2]
            },
            "metric": f"{top_outlier_col[1]} unusual projects",
            "level": "warning"
        })

    # 5. Cleanliness & Integrity Insight
    total_missing = int(df.isnull().sum().sum())
    if total_missing == 0 and int(df.duplicated().sum()) == 0:
        insights.append({
            "type": "quality",
            "badge": "Data Quality",
            "title": "Complete & Clean Dataset",
            "description": "Every single building has 100% complete records with zero missing fields and zero duplicated rows.",
            "metric": "100% Complete",
            "level": "positive"
        })

    return insights
