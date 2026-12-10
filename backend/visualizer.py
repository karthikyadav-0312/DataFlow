import os
import tempfile
os.environ.setdefault("MPLCONFIGDIR", os.path.join(tempfile.gettempdir(), "matplotlib_dataflow"))

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import io
import base64
import re
from typing import Dict, Any, List, Optional

# Harmonious data studio color palette
PALETTE = ['#38BDF8', '#10B981', '#F59E0B', '#3B82F6', '#14B8A6', '#8B5CF6', '#F43F5E', '#94A3B8']
SURFACE_COLOR = '#111A2B'     # Card surface background
TEXT_COLOR = '#F8FAFC'        # Crisp off-white
SUBTEXT_COLOR = '#94A3B8'     # Muted slate
GRID_COLOR = '#23334D'        # Subtle border

def set_chart_style(fig, ax):
    """Applies a clean, high-contrast, modern dark aesthetic to Matplotlib figures."""
    fig.patch.set_facecolor(SURFACE_COLOR)
    ax.set_facecolor(SURFACE_COLOR)
    
    # Grid
    ax.grid(True, linestyle='--', alpha=0.35, color=GRID_COLOR, zorder=0)
    
    # Spines
    for spine in ax.spines.values():
        spine.set_color(GRID_COLOR)
        spine.set_linewidth(1.0)
    
    # Ticks & labels
    ax.tick_params(colors=SUBTEXT_COLOR, labelsize=9)
    ax.xaxis.label.set_color(TEXT_COLOR)
    ax.xaxis.label.set_fontsize(10)
    ax.xaxis.label.set_fontweight('semibold')
    ax.yaxis.label.set_color(TEXT_COLOR)
    ax.yaxis.label.set_fontsize(10)
    ax.yaxis.label.set_fontweight('semibold')
    ax.title.set_color(TEXT_COLOR)
    ax.title.set_fontsize(12)
    ax.title.set_fontweight('bold')

def fig_to_base64(fig) -> str:
    """Converts a matplotlib figure to base64 PNG string."""
    buf = io.BytesIO()
    fig.savefig(buf, format='png', bbox_inches='tight', dpi=150, facecolor=fig.get_facecolor(), edgecolor='none')
    buf.seek(0)
    encoded = base64.b64encode(buf.read()).decode('utf-8')
    plt.close(fig)
    return f"data:image/png;base64,{encoded}"

def is_id_col(col_name: str) -> bool:
    """Checks if a column name is an identifier like Building_ID, Order_ID."""
    name_clean = str(col_name).strip().lower()
    return bool(re.search(r'(^|_)id$|code$|key$|ref$|^id$|uuid$|serial$|^no$', name_clean))

def friendly_label(col: str) -> str:
    """Returns a clean user-facing title for chart axes and headings."""
    mapping = {
        'Building_Type': 'Building Type',
        'Floors': 'Number of Floors',
        'Built_Up_Area_Sqm': 'Built-Up Area (sq m)',
        'Plot_Area_Sqm': 'Plot Area (sq m)',
        'Concrete_Strength_MPa': 'Concrete Strength (MPa)',
        'Steel_Used_Kg': 'Steel Consumption (kg)',
        'Cement_Bags': 'Cement Used (bags)',
        'Bricks_Used': 'Bricks Used',
        'Labour_Count': 'Workforce Count',
        'Construction_Days': 'Construction Days',
        'Material_Cost_INR': 'Material Cost (₹)',
        'Labour_Cost_INR': 'Labor Cost (₹)',
        'Equipment_Cost_INR': 'Equipment Cost (₹)',
        'Planned_Cost_INR': 'Planned Budget (₹)',
        'Actual_Total_Cost_INR': 'Actual Total Cost (₹)',
        'Cost_Variance_Pct': 'Cost Variance (%)',
        'Completion_Pct': 'Completion (%)',
        'Delay_Days': 'Delay (days)',
        'Energy_Consumption_kWh': 'Energy (kWh)',
        'Water_Consumption_Litres': 'Water (Litres)',
        'Quality_Score_100': 'Quality Score',
        'Safety_Incidents': 'Safety Incidents',
        'Inspection_Score_100': 'Inspection Score',
    }
    return mapping.get(col, col.replace('_', ' '))

def plot_correlation_heatmap(df: pd.DataFrame, num_cols: List[str]) -> Optional[Dict[str, Any]]:
    """Generates an annotated correlation heatmap with clear beginner explanation."""
    # Exclude ID columns strictly
    clean_num_cols = [c for c in num_cols if not is_id_col(c)]
    if len(clean_num_cols) < 2:
        return None
    
    # Pick top 8 key metrics for clean readability
    cols = clean_num_cols[:8]
    sub_df = df[cols].apply(pd.to_numeric, errors='coerce')
    corr = sub_df.corr().fillna(0).values
    
    fig, ax = plt.subplots(figsize=(7.8, 6.2))
    set_chart_style(fig, ax)
    
    # Blue for positive, Red for negative
    cax = ax.imshow(corr, cmap='coolwarm', vmin=-1, vmax=1, zorder=2)
    cbar = fig.colorbar(cax, ax=ax, fraction=0.046, pad=0.04)
    cbar.ax.yaxis.set_tick_params(color=SUBTEXT_COLOR, labelsize=8)
    plt.setp(cbar.ax.yaxis.get_ticklabels(), color=SUBTEXT_COLOR)
    
    friendly_labels = [friendly_label(c) for c in cols]
    ax.set_xticks(range(len(cols)))
    ax.set_yticks(range(len(cols)))
    ax.set_xticklabels(friendly_labels, rotation=35, ha='right', color=TEXT_COLOR, fontsize=8.5)
    ax.set_yticklabels(friendly_labels, color=TEXT_COLOR, fontsize=8.5)
    
    for i in range(len(cols)):
        for j in range(len(cols)):
            val = corr[i, j]
            text_col = '#ffffff' if abs(val) > 0.4 else '#1e293b'
            ax.text(j, i, f"{val:+.2f}", ha='center', va='center', color=text_col, fontsize=8, fontweight='bold', zorder=3)
            
    ax.set_title("Relationship Heatmap (Pearson Correlation)\nBlue = Both Increase Together | Red = Opposite Movement", pad=14, fontsize=10.5)
    ax.grid(False)
    
    return {
        "id": "corr_heatmap",
        "title": "Variable Relationship Heatmap",
        "type": "heatmap",
        "image": fig_to_base64(fig),
        "description": "Visualizes whether pairs of metrics increase together (blue) or move in opposite directions (red). Values near 0 show little to no connection."
    }

def plot_categorical_bar(df: pd.DataFrame, cat_col: str, num_col: Optional[str] = None, agg: str = 'mean', custom_title: Optional[str] = None, custom_desc: Optional[str] = None) -> Optional[Dict[str, Any]]:
    """Generates a clean bar chart with proper mean/count aggregation (never summing IDs)."""
    if is_id_col(cat_col) or (num_col and is_id_col(num_col)):
        return None
        
    clean_series = df.dropna(subset=[cat_col])
    if clean_series.empty:
        return None
        
    if num_col and num_col in df.columns:
        numeric_series = pd.to_numeric(clean_series[num_col], errors='coerce')
        temp_df = clean_series.copy()
        temp_df[num_col] = numeric_series
        temp_df = temp_df.dropna(subset=[num_col])
        
        if agg == 'sum':
            grouped = temp_df.groupby(cat_col)[num_col].sum()
            y_label = f"Total {friendly_label(num_col)}"
            agg_word = "Total"
        elif agg == 'mean':
            grouped = temp_df.groupby(cat_col)[num_col].mean()
            y_label = f"Average {friendly_label(num_col)}"
            agg_word = "Average"
        else:
            grouped = temp_df.groupby(cat_col)[num_col].count()
            y_label = "Project Count"
            agg_word = "Count"
    else:
        grouped = clean_series[cat_col].value_counts()
        y_label = "Project Count"
        agg_word = "Count"
        
    grouped = grouped.sort_values(ascending=False).head(8)
    if grouped.empty:
        return None
        
    fig, ax = plt.subplots(figsize=(7.5, 4.8))
    set_chart_style(fig, ax)
    
    categories = [str(x) for x in grouped.index]
    values = grouped.values
    colors = [PALETTE[i % len(PALETTE)] for i in range(len(categories))]
    
    bars = ax.bar(categories, values, color=colors, alpha=0.9, width=0.52, zorder=3, edgecolor='#23334D', linewidth=0.8)
    
    for bar in bars:
        h = bar.get_height()
        display_val = f"{h:,.1f}" if (h < 100 and h % 1 != 0) else f"{h:,.0f}"
        ax.annotate(display_val,
                    xy=(bar.get_x() + bar.get_width() / 2, h),
                    xytext=(0, 4),
                    textcoords="offset points",
                    ha='center', va='bottom',
                    fontsize=8.5, color=TEXT_COLOR, fontweight='semibold')
                    
    ax.set_xticks(range(len(categories)))
    ax.set_xticklabels(categories, rotation=20, ha='right')
    ax.set_ylabel(y_label)
    
    chart_title = custom_title or (f"{agg_word} {friendly_label(num_col)} by {friendly_label(cat_col)}" if num_col else f"{friendly_label(cat_col)} Distribution")
    ax.set_title(chart_title)
    
    chart_desc = custom_desc or (f"Compares {friendly_label(cat_col)} categories ranked by {agg_word.lower()} {friendly_label(num_col)}." if num_col else f"Shows the number of records across {friendly_label(cat_col)} groups.")
    
    return {
        "id": f"bar_{cat_col}_{num_col or 'count'}_{agg}",
        "title": chart_title,
        "type": "bar",
        "image": fig_to_base64(fig),
        "description": chart_desc
    }

def plot_distribution_hist(df: pd.DataFrame, num_col: str, custom_title: Optional[str] = None, custom_desc: Optional[str] = None) -> Optional[Dict[str, Any]]:
    """Plots histogram frequency distribution with average and median lines."""
    if is_id_col(num_col):
        return None
        
    valid = pd.to_numeric(df[num_col], errors='coerce').dropna()
    if len(valid) < 5:
        return None
        
    fig, ax = plt.subplots(figsize=(7.5, 4.8))
    set_chart_style(fig, ax)
    
    # Histogram
    ax.hist(valid, bins='auto', color='#38BDF8', alpha=0.75, edgecolor='#23334D', linewidth=1, zorder=3)
    
    # Benchmarks
    mean_val = valid.mean()
    median_val = valid.median()
    ax.axvline(mean_val, color='#10B981', linestyle='--', linewidth=2, label=f'Average (Mean): {mean_val:,.1f}', zorder=4)
    ax.axvline(median_val, color='#F59E0B', linestyle=':', linewidth=2, label=f'Typical (Median): {median_val:,.1f}', zorder=4)
    
    ax.set_xlabel(friendly_label(num_col))
    ax.set_ylabel("Number of Projects / Records")
    
    title = custom_title or f"Distribution of {friendly_label(num_col)}"
    ax.set_title(title)
    
    legend = ax.legend(frameon=True, facecolor=SURFACE_COLOR, edgecolor=GRID_COLOR, fontsize=8.5)
    for text in legend.get_texts():
        text.set_color(TEXT_COLOR)
        
    desc = custom_desc or f"Shows how {friendly_label(num_col)} values are distributed across projects. The dotted line marks the typical (median) point."
    
    return {
        "id": f"hist_{num_col}",
        "title": title,
        "type": "histogram",
        "image": fig_to_base64(fig),
        "description": desc
    }

def plot_scatter(df: pd.DataFrame, x_col: str, y_col: str, hue_col: Optional[str] = None, custom_title: Optional[str] = None, custom_desc: Optional[str] = None) -> Optional[Dict[str, Any]]:
    """Generates scatter plot with trendline."""
    if is_id_col(x_col) or is_id_col(y_col) or x_col == y_col:
        return None
    if x_col not in df.columns or y_col not in df.columns:
        return None
        
    try:
        cols = [x_col, y_col]
        if hue_col and hue_col in df.columns and hue_col not in cols and not is_id_col(hue_col):
            cols.append(hue_col)
        sub = df[cols].dropna().copy()
        
        sub[x_col] = pd.to_numeric(sub[x_col], errors='coerce')
        sub[y_col] = pd.to_numeric(sub[y_col], errors='coerce')
        sub = sub.dropna(subset=[x_col, y_col])
        if len(sub) < 5:
            return None
            
        fig, ax = plt.subplots(figsize=(7.5, 4.8))
        set_chart_style(fig, ax)
        
        if hue_col and hue_col in sub.columns:
            groups = sub.groupby(hue_col)
            for idx, (name, group) in enumerate(groups):
                color = PALETTE[idx % len(PALETTE)]
                ax.scatter(group[x_col], group[y_col], label=str(name), color=color, alpha=0.75, s=36, edgecolors='none', zorder=3)
            legend = ax.legend(frameon=True, facecolor=SURFACE_COLOR, edgecolor=GRID_COLOR, fontsize=8.5)
            if legend:
                for text in legend.get_texts():
                    text.set_color(TEXT_COLOR)
        else:
            ax.scatter(sub[x_col], sub[y_col], color='#38BDF8', alpha=0.75, s=36, edgecolors='none', zorder=3)
            
        try:
            if sub[x_col].nunique() > 1 and sub[y_col].nunique() > 1:
                z = np.polyfit(sub[x_col], sub[y_col], 1)
                p = np.poly1d(z)
                x_vals = np.linspace(sub[x_col].min(), sub[x_col].max(), 100)
                ax.plot(x_vals, p(x_vals), color='#10B981', linestyle='--', linewidth=2, label='General Trendline', zorder=4)
        except Exception:
            pass
            
        ax.set_xlabel(friendly_label(x_col))
        ax.set_ylabel(friendly_label(y_col))
        
        title = custom_title or f"{friendly_label(x_col)} vs. {friendly_label(y_col)}"
        ax.set_title(title)
        
        desc = custom_desc or f"Each point represents a project. The dashed line visualizes how {friendly_label(y_col)} changes as {friendly_label(x_col)} changes."
        
        return {
            "id": f"scatter_{x_col}_{y_col}",
            "title": title,
            "type": "scatter",
            "image": fig_to_base64(fig),
            "description": desc
        }
    except Exception:
        plt.close('all')
        return None

def plot_box(df: pd.DataFrame, cat_col: str, num_col: str, custom_title: Optional[str] = None, custom_desc: Optional[str] = None) -> Optional[Dict[str, Any]]:
    """Plots comparative box plots across categories (excluding IDs)."""
    if is_id_col(cat_col) or is_id_col(num_col) or cat_col == num_col:
        return None
    try:
        sub = df[[cat_col, num_col]].dropna().copy()
        sub[num_col] = pd.to_numeric(sub[num_col], errors='coerce')
        sub = sub.dropna()
        top_cats = sub[cat_col].value_counts().head(5).index
        sub = sub[sub[cat_col].isin(top_cats)]
        
        if len(top_cats) < 2:
            return None
            
        data_by_cat = [sub[sub[cat_col] == c][num_col].dropna().values for c in top_cats]
        data_by_cat = [d for d in data_by_cat if len(d) > 0]
        if len(data_by_cat) < 2:
            return None
            
        fig, ax = plt.subplots(figsize=(7.5, 4.8))
        set_chart_style(fig, ax)
        
        bp = ax.boxplot(data_by_cat, patch_artist=True, zorder=3)
        for idx, patch in enumerate(bp.get('boxes', [])):
            patch.set_facecolor(PALETTE[idx % len(PALETTE)])
            patch.set_alpha(0.7)
            patch.set_edgecolor(TEXT_COLOR)
        for median in bp.get('medians', []):
            median.set_color('#ffffff')
            median.set_linewidth(2)
            
        ax.set_ylabel(friendly_label(num_col))
        title = custom_title or f"{friendly_label(num_col)} Variance across {friendly_label(cat_col)}"
        ax.set_title(title)
        ax.set_xticks(range(1, len(data_by_cat) + 1))
        ax.set_xticklabels([str(c) for c in top_cats[:len(data_by_cat)]], rotation=20, ha='right')
        
        desc = custom_desc or f"Compares the typical range, spread, and exceptions of {friendly_label(num_col)} across {friendly_label(cat_col)} groups."
        
        return {
            "id": f"box_{cat_col}_{num_col}",
            "title": title,
            "type": "box",
            "image": fig_to_base64(fig),
            "description": desc
        }
    except Exception:
        plt.close('all')
        return None

def auto_generate_gallery(df: pd.DataFrame, numerical_cols: List[str], categorical_cols: List[str], datetime_cols: List[str]) -> List[Dict[str, Any]]:
    """Intelligently composes the best 4 to 6 beginner-friendly charts for any dataset."""
    gallery = []
    cols = df.columns.tolist()
    
    # 1. SPECIAL DETECTION: Construction Dataset Specific Tailored Charts
    if 'Building_Type' in cols and ('Actual_Total_Cost_INR' in cols or 'Built_Up_Area_Sqm' in cols):
        # 1. Correlation Matrix Heatmap
        c_heatmap = plot_correlation_heatmap(df, [c for c in numerical_cols if not is_id_col(c)])
        if c_heatmap:
            gallery.append(c_heatmap)
            
        # 2. Average construction cost by building type
        if 'Actual_Total_Cost_INR' in cols:
            b_chart = plot_categorical_bar(
                df, 'Building_Type', 'Actual_Total_Cost_INR', agg='mean',
                custom_title="Average Construction Cost by Building Type",
                custom_desc="Compares the average expenditure across residential, commercial, institutional, and industrial building projects."
            )
            if b_chart:
                gallery.append(b_chart)
                
        # 3. Number of floors distribution
        if 'Floors' in cols:
            f_chart = plot_distribution_hist(
                df, 'Floors',
                custom_title="Number of Floors Distribution",
                custom_desc="Shows how building heights are distributed across projects, highlighting the most frequent floor counts."
            )
            if f_chart:
                gallery.append(f_chart)
                
        # 4. Built-up area versus construction cost
        if 'Built_Up_Area_Sqm' in cols and 'Actual_Total_Cost_INR' in cols:
            s_chart = plot_scatter(
                df, 'Built_Up_Area_Sqm', 'Actual_Total_Cost_INR', hue_col='Building_Type',
                custom_title="Built-Up Area vs. Construction Cost",
                custom_desc="Examines how construction cost increases as built-up floor area expands, with distinct colors for each building type."
            )
            if s_chart:
                gallery.append(s_chart)
                
        # 5. Construction delay distribution
        if 'Delay_Days' in cols:
            d_chart = plot_distribution_hist(
                df, 'Delay_Days',
                custom_title="Construction Delay Distribution",
                custom_desc="Displays project timeline delays, showing typical on-time delivery vs. extreme backlog projects."
            )
            if d_chart:
                gallery.append(d_chart)
                
        # 6. Material usage comparison (Steel consumption by building type)
        if 'Steel_Used_Kg' in cols:
            m_chart = plot_categorical_bar(
                df, 'Building_Type', 'Steel_Used_Kg', agg='mean',
                custom_title="Average Steel Usage by Building Type",
                custom_desc="Compares the average steel material consumed (kg) across building classifications."
            )
            if m_chart:
                gallery.append(m_chart)
                
        return gallery

    # 2. GENERAL INTEL ENGINE FOR ANY DATASET (strictly excluding IDs)
    clean_nums = [c for c in numerical_cols if not is_id_col(c)]
    clean_cats = [c for c in categorical_cols if not is_id_col(c) and df[c].nunique() <= 30]

    # Correlation Heatmap
    if len(clean_nums) >= 2:
        try:
            chart = plot_correlation_heatmap(df, clean_nums)
            if chart:
                gallery.append(chart)
        except Exception:
            pass
            
    # Categorical Bar chart (Average of top numeric metric by category)
    if clean_cats:
        try:
            c_col = clean_cats[0]
            n_col = clean_nums[0] if clean_nums else None
            chart = plot_categorical_bar(df, c_col, n_col, agg='mean' if n_col else 'count')
            if chart:
                gallery.append(chart)
        except Exception:
            pass
            
    # Numeric Distribution Histogram
    if clean_nums:
        try:
            n_col = clean_nums[1] if len(clean_nums) > 1 else clean_nums[0]
            chart = plot_distribution_hist(df, n_col)
            if chart:
                gallery.append(chart)
        except Exception:
            pass
            
    # Scatter Plot
    if len(clean_nums) >= 2:
        try:
            x_col, y_col = clean_nums[0], clean_nums[1]
            hue = clean_cats[0] if clean_cats and df[clean_cats[0]].nunique() <= 5 else None
            chart = plot_scatter(df, x_col, y_col, hue_col=hue)
            if chart:
                gallery.append(chart)
        except Exception:
            pass

    return gallery
