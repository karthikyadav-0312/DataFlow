import os
import tempfile
os.environ.setdefault("MPLCONFIGDIR", os.path.join(tempfile.gettempdir(), "matplotlib_dataflow"))

from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from pydantic import BaseModel
import pandas as pd
import numpy as np
import io
import uuid
import time
from typing import Optional, List, Dict, Any

from sample_datasets import generate_sample_datasets
from analyzer import compute_dataset_summary, classify_column
import visualizer

app = FastAPI(title="Data Analysis API", description="Automated statistical data analysis and visualization engine")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": str(exc.detail)}
    )

@app.exception_handler(Exception)
async def unhandled_exception_handler(request, exc: Exception):
    import traceback
    traceback.print_exc()
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal server error: {str(exc)}"}
    )

# In-memory session store (with timestamp for basic expiration)
SESSION_STORE: Dict[str, Dict[str, Any]] = {}
MAX_SESSIONS = 50

# Pre-generate sample datasets on startup
SAMPLES = generate_sample_datasets()

def sanitize_columns(columns) -> List[str]:
    """Ensures all column headers are clean, non-empty, and completely unique."""
    seen = {}
    new_cols = []
    for i, c in enumerate(columns):
        raw = str(c).strip() if pd.notnull(c) and str(c).strip() else f"column_{i+1}"
        if raw in seen:
            seen[raw] += 1
            new_cols.append(f"{raw}_{seen[raw]}")
        else:
            seen[raw] = 1
            new_cols.append(raw)
    return new_cols

def clean_for_json(obj: Any) -> Any:
    """Recursively converts NaN, Infinity, and numpy types to JSON-compliant primitives."""
    if obj is None:
        return None
    if isinstance(obj, (float, np.floating)):
        if np.isnan(obj) or np.isinf(obj):
            return None
        return float(obj)
    if isinstance(obj, (int, np.integer)):
        return int(obj)
    if isinstance(obj, (pd.Timestamp, np.datetime64)):
        return str(obj)
    if isinstance(obj, dict):
        return {str(k): clean_for_json(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple, set)):
        return [clean_for_json(x) for x in obj]
    if pd.isna(obj):
        return None
    return obj

def prune_sessions():
    """Keeps the session store within memory bounds."""
    if len(SESSION_STORE) > MAX_SESSIONS:
        # Remove oldest 15 sessions
        sorted_keys = sorted(SESSION_STORE.keys(), key=lambda k: SESSION_STORE[k].get("timestamp", 0))
        for k in sorted_keys[:15]:
            del SESSION_STORE[k]

def store_session(df: pd.DataFrame, filename: str) -> str:
    prune_sessions()
    session_id = uuid.uuid4().hex
    
    # Run analysis
    summary = compute_dataset_summary(df)
    gallery = visualizer.auto_generate_gallery(
        df,
        summary["numerical_columns"],
        summary["categorical_columns"],
        summary["datetime_columns"]
    )
    
    SESSION_STORE[session_id] = {
        "df": df,
        "filename": filename,
        "summary": summary,
        "charts": gallery,
        "timestamp": time.time()
    }
    return session_id

def sanitize_for_json(records: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Replaces NaN, Infinity, etc. with None for JSON compliance."""
    return [clean_for_json(r) for r in records]

@app.get("/api/health")
def health_check():
    return {"status": "online", "sessions_active": len(SESSION_STORE)}

@app.post("/api/upload")
async def upload_dataset(file: UploadFile = File(...)):
    filename = file.filename or "uploaded_data.csv"
    ext = filename.split(".")[-1].lower()
    
    if ext not in ["csv", "xlsx", "xls"]:
        raise HTTPException(status_code=400, detail="Unsupported file format. Please upload a .csv, .xlsx, or .xls file.")
    
    content = await file.read()
    
    # 50MB safeguard
    if len(content) > 50 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large. Maximum size supported is 50MB.")
        
    try:
        if ext == "csv":
            df = None
            encodings = ["utf-8", "utf-8-sig", "latin1", "cp1252"]
            for enc in encodings:
                try:
                    df = pd.read_csv(io.BytesIO(content), encoding=enc, sep=None, engine='python')
                    break
                except Exception:
                    continue
            if df is None:
                df = pd.read_csv(io.BytesIO(content), encoding='latin1')
        else:
            df = pd.read_excel(io.BytesIO(content))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse file: {str(e)}")
        
    if df is None or df.empty:
        raise HTTPException(status_code=400, detail="The uploaded file contains no rows or readable tabular data.")
        
    # Standardize and deduplicate column headers
    df.columns = sanitize_columns(df.columns)
    
    try:
        session_id = store_session(df, filename)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Data analysis error: {str(e)}")
        
    session = SESSION_STORE[session_id]
    preview_df = df.head(25)
    preview_records = sanitize_for_json(preview_df.to_dict(orient="records"))
    
    result = {
        "session_id": session_id,
        "filename": filename,
        "summary": session["summary"],
        "charts": session["charts"],
        "preview": preview_records,
        "columns": [str(c) for c in df.columns]
    }
    return JSONResponse(content=clean_for_json(result))

@app.get("/api/sample/{dataset_id}")
def load_sample_dataset(dataset_id: str):
    if dataset_id not in SAMPLES:
        raise HTTPException(status_code=404, detail="Sample dataset not found.")
        
    df = SAMPLES[dataset_id].copy()
    names_map = {
        "ecommerce": "Global_Ecommerce_Sales.csv",
        "saas": "SaaS_Subscription_Retention.csv",
        "hr": "Employee_Performance_HR.csv"
    }
    filename = names_map.get(dataset_id, f"{dataset_id}.csv")
    
    session_id = store_session(df, filename)
    session = SESSION_STORE[session_id]
    
    preview_df = df.head(25)
    preview_records = sanitize_for_json(preview_df.to_dict(orient="records"))
    
    result = {
        "session_id": session_id,
        "filename": filename,
        "summary": session["summary"],
        "charts": session["charts"],
        "preview": preview_records,
        "columns": [str(c) for c in df.columns]
    }
    return JSONResponse(content=clean_for_json(result))

@app.get("/api/preview")
def get_dataset_page(session_id: str, page: int = Query(1, ge=1), page_size: int = Query(20, ge=5, le=100), search: Optional[str] = None):
    if session_id not in SESSION_STORE:
        raise HTTPException(status_code=404, detail="Session expired or invalid.")
        
    df = SESSION_STORE[session_id]["df"]
    
    filtered_df = df
    if search and search.strip():
        q = search.strip().lower()
        mask = df.astype(str).apply(lambda row: row.str.lower().str.contains(q).any(), axis=1)
        filtered_df = df[mask]
        
    total_matching = len(filtered_df)
    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size
    page_records = sanitize_for_json(filtered_df.iloc[start_idx:end_idx].to_dict(orient="records"))
    
    result = {
        "page": page,
        "page_size": page_size,
        "total_records": total_matching,
        "total_pages": max(1, (total_matching + page_size - 1) // page_size),
        "data": page_records
    }
    return JSONResponse(content=clean_for_json(result))

class CustomChartRequest(BaseModel):
    session_id: str
    chart_type: str # bar, line, scatter, histogram, box, pie
    x_col: str
    y_col: Optional[str] = None
    agg: Optional[str] = "sum" # sum, mean, count
    hue_col: Optional[str] = None

@app.post("/api/custom-chart")
def create_custom_chart(req: CustomChartRequest):
    if req.session_id not in SESSION_STORE:
        raise HTTPException(status_code=404, detail="Session expired.")
        
    df = SESSION_STORE[req.session_id]["df"]
    
    if req.x_col not in df.columns:
        raise HTTPException(status_code=400, detail=f"Column '{req.x_col}' does not exist.")

    # Guard against invalid ID aggregations
    if visualizer.is_id_col(req.x_col) and req.chart_type.lower() in ["bar", "pie"]:
        raise HTTPException(
            status_code=400,
            detail=f"'{req.x_col}' is a unique record identifier, not a categorical group. Plotting individual IDs produces overcrowded visuals. Please select a category (e.g. 'Building_Type') instead."
        )
    if req.y_col and visualizer.is_id_col(req.y_col):
        raise HTTPException(
            status_code=400,
            detail=f"'{req.y_col}' contains identifier codes. Summing or averaging ID numbers produces meaningless calculations. Please choose a measurable metric (e.g. 'Actual_Total_Cost_INR' or 'Built_Up_Area_Sqm')."
        )
        
    chart_obj = None
    ctype = req.chart_type.lower()
    
    try:
        if ctype == "bar":
            chart_obj = visualizer.plot_categorical_bar(df, req.x_col, req.y_col, agg=req.agg or 'sum')
        elif ctype == "line":
            if not req.y_col:
                raise HTTPException(status_code=400, detail="Line chart requires a Y numerical column.")
            chart_obj = visualizer.plot_timeseries_line(df, req.x_col, req.y_col, agg=req.agg or 'sum')
            if not chart_obj:
                # If x isn't datetime, fallback to sorted line
                fig, ax = visualizer.plt.subplots(figsize=(7.5, 4.8))
                visualizer.set_chart_style(fig, ax)
                grouped = df.groupby(req.x_col)[req.y_col].mean().head(20)
                ax.plot([str(k) for k in grouped.index], grouped.values, color='#06B6D4', marker='o', linewidth=2)
                ax.set_title(f"Average {req.y_col} by {req.x_col}")
                ax.set_xticklabels([str(k) for k in grouped.index], rotation=30, ha='right')
                chart_obj = {
                    "id": f"custom_line_{req.x_col}_{req.y_col}",
                    "title": f"{req.y_col} across {req.x_col}",
                    "type": "line",
                    "image": visualizer.fig_to_base64(fig),
                    "description": f"Custom aggregated line plot of {req.y_col} by {req.x_col}."
                }
        elif ctype == "scatter":
            if not req.y_col:
                raise HTTPException(status_code=400, detail="Scatter plot requires a Y numerical column.")
            chart_obj = visualizer.plot_scatter(df, req.x_col, req.y_col, hue_col=req.hue_col)
        elif ctype == "histogram":
            chart_obj = visualizer.plot_distribution_hist(df, req.x_col)
        elif ctype == "box":
            if not req.y_col:
                raise HTTPException(status_code=400, detail="Box plot requires both a category and numeric column.")
            chart_obj = visualizer.plot_box(df, req.x_col, req.y_col)
        elif ctype == "pie":
            chart_obj = visualizer.plot_donut(df, req.x_col)
            if not chart_obj:
                # If too many categories, take top 6
                sub_counts = df[req.x_col].value_counts().head(6)
                fig, ax = visualizer.plt.subplots(figsize=(6.5, 4.8))
                fig.patch.set_facecolor(visualizer.SURFACE_COLOR)
                ax.pie(sub_counts.values, labels=[str(x) for x in sub_counts.index], autopct='%1.1f%%',
                       colors=visualizer.PALETTE[:len(sub_counts)], startangle=140,
                       textprops={'color': visualizer.TEXT_COLOR})
                ax.set_title(f"Top 6 Categories in {req.x_col}", color=visualizer.TEXT_COLOR, fontweight='bold')
                chart_obj = {
                    "id": f"custom_pie_{req.x_col}",
                    "title": f"Top Categories of {req.x_col}",
                    "type": "pie",
                    "image": visualizer.fig_to_base64(fig),
                    "description": f"Custom pie distribution of top 6 categories in {req.x_col}."
                }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to generate chart: {str(e)}")
        
    if not chart_obj:
        raise HTTPException(status_code=400, detail="Could not generate chart with chosen columns. Please try another combination.")
        
    return JSONResponse(content=clean_for_json(chart_obj))

class CleanRequest(BaseModel):
    session_id: str
    action: str # drop_duplicates, drop_missing, impute_mean, impute_median, impute_mode, remove_outliers, drop_column
    column: Optional[str] = None

@app.post("/api/clean")
def clean_dataset(req: CleanRequest):
    if req.session_id not in SESSION_STORE:
        raise HTTPException(status_code=404, detail="Session expired.")
        
    session = SESSION_STORE[req.session_id]
    df = session["df"].copy()
    
    initial_rows = len(df)
    action_desc = ""
    
    if req.action == "drop_duplicates":
        df = df.drop_duplicates()
        dropped = initial_rows - len(df)
        action_desc = f"Removed {dropped:,} duplicate rows."
        
    elif req.action == "drop_missing":
        if req.column and req.column in df.columns:
            df = df.dropna(subset=[req.column])
            dropped = initial_rows - len(df)
            action_desc = f"Dropped {dropped:,} rows with missing '{req.column}'."
        else:
            df = df.dropna()
            dropped = initial_rows - len(df)
            action_desc = f"Dropped {dropped:,} rows with any missing values."
            
    elif req.action == "impute_mean":
        if req.column and req.column in df.columns:
            numeric_val = pd.to_numeric(df[req.column], errors='coerce')
            mean_val = numeric_val.mean()
            df[req.column] = df[req.column].fillna(mean_val)
            action_desc = f"Filled missing values in '{req.column}' with mean ({mean_val:.2f})."
            
    elif req.action == "impute_median":
        if req.column and req.column in df.columns:
            numeric_val = pd.to_numeric(df[req.column], errors='coerce')
            med_val = numeric_val.median()
            df[req.column] = df[req.column].fillna(med_val)
            action_desc = f"Filled missing values in '{req.column}' with median ({med_val:.2f})."
            
    elif req.action == "impute_mode":
        if req.column and req.column in df.columns:
            mode_s = df[req.column].mode().dropna()
            if not mode_s.empty:
                mode_val = mode_s.iloc[0]
                df[req.column] = df[req.column].fillna(mode_val)
                action_desc = f"Filled missing values in '{req.column}' with mode ('{mode_val}')."
            else:
                action_desc = f"No dominant mode found for '{req.column}'."
            
    elif req.action == "remove_outliers":
        if req.column and req.column in df.columns:
            series = pd.to_numeric(df[req.column], errors='coerce')
            q25 = series.quantile(0.25)
            q75 = series.quantile(0.75)
            iqr = q75 - q25
            lower = q25 - 1.5 * iqr
            upper = q75 + 1.5 * iqr
            df = df[(series >= lower) & (series <= upper)]
            dropped = initial_rows - len(df)
            action_desc = f"Filtered out {dropped:,} outlier rows beyond IQR bounds on '{req.column}'."
            
    elif req.action == "drop_column":
        if req.column and req.column in df.columns:
            df = df.drop(columns=[req.column])
            action_desc = f"Dropped column '{req.column}'."

    # Update session with cleaned dataframe and recalculate summary & gallery
    session["df"] = df
    summary = compute_dataset_summary(df)
    gallery = visualizer.auto_generate_gallery(
        df,
        summary["numerical_columns"],
        summary["categorical_columns"],
        summary["datetime_columns"]
    )
    session["summary"] = summary
    session["charts"] = gallery
    
    preview_df = df.head(25)
    preview_records = sanitize_for_json(preview_df.to_dict(orient="records"))
    
    result = {
        "status": "success",
        "action_desc": action_desc,
        "summary": summary,
        "charts": gallery,
        "preview": preview_records,
        "columns": [str(c) for c in df.columns]
    }
    return JSONResponse(content=clean_for_json(result))

@app.get("/api/download")
def download_dataset(session_id: str, format: str = "csv"):
    if session_id not in SESSION_STORE:
        raise HTTPException(status_code=404, detail="Session expired.")
        
    session = SESSION_STORE[session_id]
    df = session["df"]
    base_name = session["filename"].rsplit(".", 1)[0]
    
    if format.lower() == "xlsx":
        buf = io.BytesIO()
        with pd.ExcelWriter(buf, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name="Cleaned_Data")
        buf.seek(0)
        return StreamingResponse(
            buf,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f'attachment; filename="{base_name}_cleaned.xlsx"'}
        )
    else:
        csv_bytes = df.to_csv(index=False).encode('utf-8')
        return StreamingResponse(
            io.BytesIO(csv_bytes),
            media_type="text/csv",
            headers={"Content-Disposition": f'attachment; filename="{base_name}_cleaned.csv"'}
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
