import pandas as pd
import numpy as np
from typing import Dict, Any, List

def classify_column(series: pd.Series) -> str:
    """Classifies a series into numeric, categorical, datetime, or text/id."""
    if pd.api.types.is_numeric_dtype(series):
        # Check if it looks like an ID or binary flag
        if series.nunique() == 2 and series.dropna().isin([0, 1]).all():
            return "boolean"
        return "numeric"
    
    # Try parsing as datetime if object
    if pd.api.types.is_datetime64_any_dtype(series):
        return "datetime"
    
    if series.dtype == 'object' or pd.api.types.is_string_dtype(series):
        # Quick check if it could be a date string
        sample = series.dropna().head(15)
        if len(sample) > 0:
            try:
                converted = pd.to_datetime(sample, errors='coerce', format='mixed')
                if converted.notnull().mean() > 0.8:
                    return "datetime"
            except Exception:
                pass
        
        # If low cardinality compared to rows, treat as categorical
        unique_ratio = series.nunique() / max(len(series), 1)
        if series.nunique() <= 50 or unique_ratio < 0.2:
            return "categorical"
        return "text"
        
    return "categorical"

def compute_dataset_summary(df: pd.DataFrame) -> Dict[str, Any]:
    """Generates comprehensive profiling, statistical analysis, and data quality check."""
    total_rows, total_cols = df.shape
    total_cells = total_rows * total_cols
    total_missing = int(df.isnull().sum().sum())
    missing_pct = round((total_missing / max(total_cells, 1)) * 100, 2)
    
    duplicate_rows = int(df.duplicated().sum())
    duplicate_pct = round((duplicate_rows / max(total_rows, 1)) * 100, 2)
    
    memory_usage_bytes = int(df.memory_usage(deep=True).sum())
    memory_str = f"{memory_usage_bytes / 1024:.1f} KB" if memory_usage_bytes < 1048576 else f"{memory_usage_bytes / 1048576:.2f} MB"
    
    columns_info = []
    numerical_cols = []
    categorical_cols = []
    datetime_cols = []
    
    col_stats = {}
    
    for col in df.columns:
        series = df[col]
        if isinstance(series, pd.DataFrame):
            series = series.iloc[:, 0]
            
        col_type = classify_column(series)
        null_count = int(series.isnull().sum())
        null_pct = round((null_count / max(total_rows, 1)) * 100, 2)
        unique_count = int(series.nunique())
        
        sample_vals = []
        for x in series.dropna().head(3).tolist():
            if pd.notnull(x):
                sample_vals.append(str(x))
            else:
                sample_vals.append(None)
                
        col_meta = {
            "name": str(col),
            "type": col_type,
            "raw_dtype": str(series.dtype),
            "missing_count": null_count,
            "missing_pct": null_pct,
            "unique_count": unique_count,
            "sample_values": sample_vals
        }
        columns_info.append(col_meta)
        
        if col_type in ["numeric", "boolean"]:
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
                
                # Outlier detection via IQR
                outliers_count = int(((valid_num < (q25 - 1.5 * iqr)) | (valid_num > (q75 + 1.5 * iqr))).sum())
                
                # Skewness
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
                    "mean": round(mean_val, 3),
                    "std": round(std_val, 3),
                    "median": round(median_val, 3),
                    "mode": round(mode_val, 3),
                    "min": round(min_val, 3),
                    "max": round(max_val, 3),
                    "q25": round(q25, 3),
                    "q75": round(q75, 3),
                    "iqr": round(iqr, 3),
                    "outliers_count": outliers_count,
                    "skewness": round(skew_val, 3),
                    "sum": round(sum_val, 3)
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
        else:
            categorical_cols.append(col)

    # Correlation Matrix calculation for numeric columns
    correlation_data = {}
    if len(numerical_cols) >= 2:
        num_df = df[numerical_cols].apply(pd.to_numeric, errors='coerce')
        corr_matrix = num_df.corr(method='pearson').fillna(0).round(3)
        correlation_data = {
            "columns": numerical_cols,
            "matrix": [[float(corr_matrix.loc[r, c]) for c in numerical_cols] for r in numerical_cols]
        }
        
    # Data Quality Assessment & Scoring
    quality_score = 100
    quality_issues = []
    
    # Check missing values
    if missing_pct > 10:
        quality_score -= min(30, int(missing_pct * 0.8))
        quality_issues.append({
            "severity": "high" if missing_pct > 25 else "medium",
            "type": "Missing Values",
            "description": f"Dataset contains {total_missing:,} missing values ({missing_pct}% of total cells).",
            "recommendation": "Impute missing values using column mean/median or drop incomplete records if critical."
        })
    elif missing_pct > 0:
        quality_score -= 5
        quality_issues.append({
            "severity": "low",
            "type": "Minor Missing Values",
            "description": f"{missing_pct}% missing values detected.",
            "recommendation": "Handle missing values before feeding into sensitive modeling pipelines."
        })
        
    # Check duplicate rows
    if duplicate_rows > 0:
        deduction = min(20, int(duplicate_pct * 1.5) + 5)
        quality_score -= deduction
        quality_issues.append({
            "severity": "medium" if duplicate_pct > 5 else "low",
            "type": "Duplicate Rows",
            "description": f"Found {duplicate_rows:,} exact duplicate rows ({duplicate_pct}% of dataset).",
            "recommendation": "Deduplicate dataset using the built-in clean action to avoid biased statistics."
        })
        
    # Check extreme outliers
    high_outlier_cols = []
    for col in numerical_cols:
        stat = col_stats.get(col, {})
        cnt = stat.get("count", 1)
        outs = stat.get("outliers_count", 0)
        if (outs / max(cnt, 1)) > 0.08:
            high_outlier_cols.append(col)
            
    if high_outlier_cols:
        quality_score -= 8
        quality_issues.append({
            "severity": "medium",
            "type": "Outlier Concentration",
            "description": f"Significant outliers detected in: {', '.join(high_outlier_cols[:4])}.",
            "recommendation": "Inspect extreme values using the box/histogram chart to verify if they are valid anomalies or data entry errors."
        })

    # Check zero variance / constant columns
    constant_cols = [c["name"] for c in columns_info if c["unique_count"] == 1]
    if constant_cols:
        quality_score -= 10
        quality_issues.append({
            "severity": "medium",
            "type": "Constant Columns",
            "description": f"Column(s) with single repeated value: {', '.join(constant_cols)}.",
            "recommendation": "Remove constant columns as they provide zero variance and analytical information."
        })

    quality_score = max(20, min(100, quality_score))

    # Generate Algorithmically Backed Insights
    insights = generate_insights(df, columns_info, col_stats, correlation_data, total_rows)

    return {
        "overview": {
            "total_rows": total_rows,
            "total_columns": total_cols,
            "total_cells": total_cells,
            "total_missing": total_missing,
            "missing_pct": missing_pct,
            "duplicate_rows": duplicate_rows,
            "duplicate_pct": duplicate_pct,
            "memory_usage": memory_str,
            "quality_score": quality_score
        },
        "columns": columns_info,
        "numerical_columns": numerical_cols,
        "categorical_columns": categorical_cols,
        "datetime_columns": datetime_cols,
        "statistics": col_stats,
        "correlation": correlation_data,
        "quality_issues": quality_issues,
        "insights": insights
    }

def generate_insights(df: pd.DataFrame, columns_info: List[Dict], col_stats: Dict, correlation_data: Dict, total_rows: int) -> List[Dict[str, Any]]:
    """Synthesizes factual, data-grounded business & statistical insights."""
    insights = []

    # 1. High Correlation Insights
    if correlation_data and "columns" in correlation_data and "matrix" in correlation_data:
        cols = correlation_data["columns"]
        matrix = correlation_data["matrix"]
        found_corr = []
        for i in range(len(cols)):
            for j in range(i + 1, len(cols)):
                r = matrix[i][j]
                if abs(r) >= 0.55:
                    found_corr.append((cols[i], cols[j], r))
        
        # Sort by absolute correlation strength
        found_corr.sort(key=lambda x: abs(x[2]), reverse=True)
        for col_a, col_b, r in found_corr[:3]:
            rel_type = "Strong positive" if r > 0 else "Strong negative"
            insights.append({
                "type": "correlation",
                "badge": "Correlation",
                "title": f"{rel_type} Relationship: {col_a} & {col_b} (r = {r})",
                "description": f"A correlation coefficient of {r} indicates that movements in '{col_a}' are closely linked with '{col_b}'. (Note: Correlation indicates mutual association, not necessarily direct causation).",
                "metric": f"r = {r}",
                "level": "positive" if abs(r) > 0.7 else "info"
            })

    # 2. Dominant Category Insights
    for col_info in columns_info:
        if col_info["type"] == "categorical":
            col_name = col_info["name"]
            stats = col_stats.get(col_name, {})
            dist = stats.get("top_distribution", [])
            if dist and len(dist) > 0:
                top_item = dist[0]
                if top_item["pct"] >= 45:
                    insights.append({
                        "type": "distribution",
                        "badge": "Category Concentration",
                        "title": f"'{top_item['label']}' dominates {col_name}",
                        "description": f"The '{top_item['label']}' segment represents {top_item['pct']}% ({top_item['count']:,} records) of all entries in '{col_name}', displaying heavy concentration.",
                        "metric": f"{top_item['pct']}% share",
                        "level": "info"
                    })
                    break

    # 3. Numeric Extreme & Skewness Insights
    for col_name, stats in col_stats.items():
        if "skewness" in stats:
            skew = stats["skewness"]
            if abs(skew) > 1.2:
                direction = "right-skewed (long tail of high values)" if skew > 0 else "left-skewed (clustering near top values)"
                insights.append({
                    "type": "statistical",
                    "badge": "Distribution Skew",
                    "title": f"High Asymmetry in {col_name}",
                    "description": f"'{col_name}' displays high skewness ({skew}), indicating that the distribution is {direction}. The median ({stats['median']}) represents a more robust central tendency measure than the mean ({stats['mean']}).",
                    "metric": f"Skew: {skew}",
                    "level": "warning" if abs(skew) > 2.0 else "info"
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
                
    if top_outlier_col and top_outlier_col[2] >= 3.0:
        insights.append({
            "type": "outlier",
            "badge": "Anomaly Alert",
            "title": f"Outlier Cluster Detected in {top_outlier_col[0]}",
            "description": f"{top_outlier_col[1]:,} data points ({top_outlier_col[2]}% of records) fall beyond 1.5x the Interquartile Range (IQR). These values could represent exceptional performance, anomalies, or measuring artifacts.",
            "metric": f"{top_outlier_col[2]}% outliers",
            "level": "warning"
        })

    # 5. Cleanliness & Integrity Insight
    total_missing = int(df.isnull().sum().sum())
    total_cells = total_rows * max(len(df.columns), 1)
    if total_missing == 0 and int(df.duplicated().sum()) == 0:
        insights.append({
            "type": "quality",
            "badge": "Data Health",
            "title": "Clean Baseline Dataset",
            "description": "Zero missing values and zero duplicate records detected across all features. The dataset is ready for rigorous exploratory and statistical modeling.",
            "metric": "100% Complete",
            "level": "positive"
        })

    return insights
