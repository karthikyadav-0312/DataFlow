# DataFlow — Automated Data Analysis & Intelligence Platform

A full-stack web application for automated exploratory data analysis, beginner-friendly statistical insights, data quality auditing, interactive cleaning, and high-resolution visualization powered by **FastAPI**, **Pandas**, **NumPy**, **Matplotlib**, and **React**.

---

## Key Features

### 1. Dataset Upload & Built-in Sample Datasets
- **Drag-and-Drop File Upload**: Supports CSV (`.csv`) and Excel spreadsheets (`.xlsx`, `.xls`) up to 50 MB with automatic UTF-8 / Latin-1 encoding fallback.
- **4 Curated Sample Datasets**:
  - **Global E-Commerce Sales** (`ecommerce`, 600 observations): Regional sales, order quantities, product categories, profit margins, and discount impacts.
  - **SaaS Customer Retention** (`saas`, 500 observations): Subscription tiers, monthly recurring revenue, platform usage hours, support tickets, and churn flags.
  - **Employee Performance & HR** (`hr`, 450 observations): Compensation distributions, departments, tenure, satisfaction scores, and attrition.
  - **Construction & Project Analytics** (`construction`, 500 buildings): Built-up floor area, actual vs. planned construction costs, number of floors, schedule delays, and material usage.

### 2. Beginner-Friendly Insights & Plain-English Correlations
- **Plain-English Explanations**: Translates variable relationships into clear statements (for example, *"Buildings with larger floor areas generally require more construction days."*).
- **Simple Relationship Badges**: Classifies correlations as **Strong Positive**, **Weak Positive**, **Strong Negative**, **Weak Negative**, or **No Clear Relationship**.
- **Causation Reminder**: Clearly highlights that correlation does not prove causation.
- **Optional Statistical Details**: Keeps exact Pearson correlation values (`r`), sample sizes (`N`), and skewness details in an expandable **Statistical Details** section for advanced users.

### 3. Interactive Relationship Heatmap
- **Clear Color Legend**: Explains Positive (moving together), Negative (moving in opposite directions), and Neutral / Weak relationships.
- **Interactive Pair Inspector**: Click or inspect variable pairs in the heatmap to read a plain-English explanation alongside an optional toggle between simple labels and exact coefficients.

### 4. Simple Data Quality Metrics & Interactive Cleaning
- **4 Clear Integrity Metrics**:
  - **Total Records**: Total rows/observations in the dataset.
  - **Missing Values**: Empty or unrecorded cells.
  - **Duplicate Records**: Identical rows that could cause double-counting.
  - **Complete Records**: Rows where 100% of fields contain valid data.
- **One-Click Cleaning Actions**: Drop duplicate rows, remove incomplete rows, impute numeric blanks (Mean/Median), impute categorical blanks (Mode), filter 1.5× IQR outliers, or drop columns—recomputing stats and charts immediately.

### 5. Smart Visualizations & Identifier Protection
- **Automatic ID Detection**: Identifies unique identifier columns (such as `Building_ID`, `Order_ID`, `Customer_ID`, `Employee_ID`) and excludes them from numerical measures and invalid `SUM` aggregations.
- **Unsuitable Chart Detector**: Warns when a custom chart configuration uses invalid axes or aggregations and offers a one-click suggested fix.
- **Auto-Generated Gallery & Custom Plotter**:
  - Variable Relationship Heatmap, Average Bar Charts, Frequency Histograms, Scatter Plots with Trendlines, Time-Series Trends, Proportional Donuts, and Box Plots.
  - Pre-configured construction insights: *Average Construction Cost by Building Type*, *Number of Floors Distribution*, *Built-Up Area vs. Construction Cost*, *Construction Delay Distribution*, and *Average Steel Usage by Building Type*.
  - Fullscreen zoom and high-resolution PNG downloads.

### 6. Export & Reporting
- Download cleaned datasets as **CSV** or **Excel (`.xlsx`)**.
- Export printable **PDF** or **HTML** executive summary reports.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend API** | Python, FastAPI, Uvicorn |
| **Data Engine** | Pandas, NumPy, OpenPyXL |
| **Visualizations** | Matplotlib (`Agg` headless renderer, Base64 PNG output) |
| **Frontend UI** | React 19, Vite 8, Vanilla CSS |
| **Icons & Export** | Lucide React, HTML2Canvas, jsPDF |

---

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Start the Backend Server
```bash
cd backend
pip install fastapi uvicorn pandas numpy matplotlib openpyxl python-multipart
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
API documentation is available at `http://127.0.0.1:8000/docs`.

### 2. Start the Frontend Application
```bash
cd frontend
npm install
npm run dev
```
Open **`http://localhost:3000`** in your browser.

---

## Project Structure

```text
DataFlow/
├── backend/
│   ├── data/
│   │   ├── construction_numeric_dataset.xlsx
│   │   ├── ecommerce_sales.csv
│   │   ├── hr_performance.csv
│   │   └── saas_retention.csv
│   ├── analyzer.py          # Column classification, ID detection, summary stats & plain-English insights
│   ├── main.py              # FastAPI endpoints (/api/upload, /api/sample, /api/custom-chart, /api/clean, /api/download)
│   ├── sample_datasets.py   # Built-in sample dataset loaders
│   └── visualizer.py        # Matplotlib chart gallery & custom chart rendering
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── DataPreviewTab.jsx
    │   │   ├── DataQualityTab.jsx
    │   │   ├── Header.jsx
    │   │   ├── InsightsTab.jsx
    │   │   ├── OverviewCards.jsx
    │   │   ├── PythonDataBackground.jsx
    │   │   ├── ReportModal.jsx
    │   │   ├── UploadSection.jsx
    │   │   └── VisualizationsTab.jsx
    │   ├── App.jsx
    │   ├── App.css
    │   └── index.css
    └── vite.config.js       # Dev server & /api proxy to port 8000
```
