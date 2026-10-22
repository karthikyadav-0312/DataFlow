import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.ticker as ticker
import numpy as np
import pandas as pd
import io
import base64
from typing import Dict, Any, List, Optional

# Python Data-Science color palette: Python blue #3776AB, emerald #2DD4A7, slate accents
PALETTE = ['#3776AB', '#2DD4A7', '#38BDF8', '#F59E0B', '#14B8A6', '#64748B', '#F43F5E', '#A78BFA']
BACKGROUND_COLOR = '#0B1220'  # Deep midnight navy
SURFACE_COLOR = '#111C2E'     # Elevated secondary background
TEXT_COLOR = '#F1F5F9'        # Soft off-white
SUBTEXT_COLOR = '#94A3B8'     # Muted slate
GRID_COLOR = '#26364A'        # Subtle blue-grey border

def set_chart_style(fig, ax):
    """Applies a modern, polished dark-glass aesthetic to Matplotlib figures."""
    fig.patch.set_facecolor(SURFACE_COLOR)
    ax.set_facecolor(SURFACE_COLOR)
    
    # Grid
    ax.grid(True, linestyle='--', alpha=0.3, color=GRID_COLOR, zorder=0)
    
    # Spines
    for spine in ax.spines.values():
        spine.set_color(GRID_COLOR)
        spine.set_linewidth(1.0)
    
    # Ticks & labels
    ax.tick_params(colors=SUBTEXT_COLOR, labelsize=9)
    ax.xaxis.label.set_color(TEXT_COLOR)
    ax.xaxis.label.set_fontsize(10)
    ax.xaxis.label.set_fontweight('medium')
    ax.yaxis.label.set_color(TEXT_COLOR)
    ax.yaxis.label.set_fontsize(10)
    ax.yaxis.label.set_fontweight('medium')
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

def plot_correlation_heatmap(df: pd.DataFrame, num_cols: List[str]) -> Optional[Dict[str, Any]]:
    """Generates an annotated correlation heatmap for numerical columns."""
    if len(num_cols) < 2:
        return None
    
    # Limit to top 8 numeric cols to keep it readable
    cols = num_cols[:8]
    sub_df = df[cols].apply(pd.to_numeric, errors='coerce')
    corr = sub_df.corr().fillna(0).values
    
    fig, ax = plt.subplots(figsize=(7.5, 6))
    set_chart_style(fig, ax)
    
    # Colormap with nice vibrant gradient
    cax = ax.imshow(corr, cmap='coolwarm', vmin=-1, vmax=1, zorder=2)
    cbar = fig.colorbar(cax, ax=ax, fraction=0.046, pad=0.04)
    cbar.ax.yaxis.set_tick_params(color=SUBTEXT_COLOR, labelsize=8)
    plt.setp(cbar.ax.yaxis.get_ticklabels(), color=SUBTEXT_COLOR)
    
    ax.set_xticks(range(len(cols)))
    ax.set_yticks(range(len(cols)))
    ax.set_xticklabels(cols, rotation=35, ha='right', color=TEXT_COLOR, fontsize=9)
    ax.set_yticklabels(cols, color=TEXT_COLOR, fontsize=9)
    
    # Add values text
    for i in range(len(cols)):
        for j in range(len(cols)):
            val = corr[i, j]
            text_col = '#ffffff' if abs(val) > 0.4 else '#1e293b'
            ax.text(j, i, f"{val:.2f}", ha='center', va='center', color=text_col, fontsize=8, fontweight='bold', zorder=3)
            
    ax.set_title("Correlation Heatmap (Pearson)", pad=14)
    ax.grid(False)
    
    return {
        "id": "corr_heatmap",
        "title": "Correlation Matrix Heatmap",
        "type": "heatmap",
        "image": fig_to_base64(fig),
        "description": "Visualizes pairwise linear correlation coefficients between numerical metrics."
    }

def plot_categorical_bar(df: pd.DataFrame, cat_col: str, num_col: Optional[str] = None, agg: str = 'count') -> Optional[Dict[str, Any]]:
    """Generates a stylish bar chart for categorical metrics."""
    clean_series = df.dropna(subset=[cat_col])
    if clean_series.empty:
        return None
        
    if num_col and num_col in df.columns:
        if agg == 'sum':
            grouped = clean_series.groupby(cat_col)[num_col].sum()
            y_label = f"Total {num_col}"
        elif agg == 'mean':
            grouped = clean_series.groupby(cat_col)[num_col].mean()
            y_label = f"Average {num_col}"
        else:
            grouped = clean_series.groupby(cat_col)[num_col].count()
            y_label = "Count"
    else:
        grouped = clean_series[cat_col].value_counts()
        y_label = "Count"
        
    # Top 8 categories for clarity
    grouped = grouped.sort_values(ascending=False).head(8)
    
    fig, ax = plt.subplots(figsize=(7.5, 4.8))
    set_chart_style(fig, ax)
    
    categories = [str(x) for x in grouped.index]
    values = grouped.values
    colors = [PALETTE[i % len(PALETTE)] for i in range(len(categories))]
    
    bars = ax.bar(categories, values, color=colors, alpha=0.9, width=0.55, zorder=3, edgecolor='#26364A', linewidth=0.8)
    
    # Annotate bar tips
    for bar in bars:
        h = bar.get_height()
        display_val = f"{h:,.1f}" if (h % 1 != 0 and h < 1000) else f"{h:,.0f}"
        ax.annotate(display_val,
                    xy=(bar.get_x() + bar.get_width() / 2, h),
                    xytext=(0, 4),
                    textcoords="offset points",
                    ha='center', va='bottom',
                    fontsize=8, color=SUBTEXT_COLOR, fontweight='semibold')
                    
    ax.set_xticks(range(len(categories)))
    ax.set_xticklabels(categories, rotation=25, ha='right')
    ax.set_ylabel(y_label)
    title_metric = f"{agg.capitalize()} of {num_col}" if num_col else "Record Count"
    ax.set_title(f"{title_metric} by {cat_col}")
    
    return {
        "id": f"bar_{cat_col}_{num_col or 'count'}",
        "title": f"{cat_col} Distribution ({title_metric})",
        "type": "bar",
        "image": fig_to_base64(fig),
        "description": f"Compares {cat_col} groups ranked by {title_metric.lower()}."
    }

def plot_distribution_hist(df: pd.DataFrame, num_col: str) -> Optional[Dict[str, Any]]:
    """Plots histogram with density outline and statistics line (mean & median)."""
    valid = pd.to_numeric(df[num_col], errors='coerce').dropna()
    if len(valid) < 5:
        return None
        
    fig, ax = plt.subplots(figsize=(7.5, 4.8))
    set_chart_style(fig, ax)
    
    # Plot histogram
    n, bins, patches = ax.hist(valid, bins='auto', color='#3776AB', alpha=0.8, edgecolor='#26364A', linewidth=1, zorder=3)
    
    # Add vertical mean and median lines
    mean_val = valid.mean()
    median_val = valid.median()
    ax.axvline(mean_val, color='#2DD4A7', linestyle='--', linewidth=1.8, label=f'Mean: {mean_val:,.1f}', zorder=4)
    ax.axvline(median_val, color='#F59E0B', linestyle=':', linewidth=2, label=f'Median: {median_val:,.1f}', zorder=4)
    
    ax.set_xlabel(num_col)
    ax.set_ylabel("Frequency")
    ax.set_title(f"Distribution of {num_col}")
    
    legend = ax.legend(frameon=True, facecolor=SURFACE_COLOR, edgecolor=GRID_COLOR, fontsize=8)
    for text in legend.get_texts():
        text.set_color(TEXT_COLOR)
        
    return {
        "id": f"hist_{num_col}",
        "title": f"{num_col} Histogram & Spread",
        "type": "histogram",
        "image": fig_to_base64(fig),
        "description": f"Frequency distribution for {num_col} illustrating skewness, spread, and central metrics."
    }

def plot_timeseries_line(df: pd.DataFrame, date_col: str, num_col: str, agg: str = 'sum') -> Optional[Dict[str, Any]]:
    """Generates a smooth line chart for time-series trends."""
    sub_df = df[[date_col, num_col]].dropna().copy()
    sub_df[date_col] = pd.to_datetime(sub_df[date_col], errors='coerce')
    sub_df = sub_df.dropna(subset=[date_col])
    if len(sub_df) < 3:
        return None
        
    sub_df[num_col] = pd.to_numeric(sub_df[num_col], errors='coerce')
    sub_df = sub_df.dropna(subset=[num_col])
    
    # Sort and aggregate by appropriate period (Day/Week/Month)
    sub_df = sub_df.sort_values(by=date_col)
    time_span = (sub_df[date_col].max() - sub_df[date_col].min()).days
    freq = 'ME' if time_span > 60 else 'W' if time_span > 20 else 'D'
    
    resampled = sub_df.set_index(date_col).resample(freq)[num_col]
    series = resampled.sum() if agg == 'sum' else resampled.mean()
    series = series.dropna()
    
    if len(series) < 2:
        return None
        
    fig, ax = plt.subplots(figsize=(7.5, 4.8))
    set_chart_style(fig, ax)
    
    dates_str = [d.strftime('%Y-%m-%d') for d in series.index]
    ax.plot(dates_str, series.values, color='#2DD4A7', linewidth=2.2, marker='o', markersize=4, zorder=3)
    ax.fill_between(range(len(dates_str)), series.values, color='#2DD4A7', alpha=0.15, zorder=2)
    
    # Thin tick labels if many points
    step = max(1, len(dates_str) // 8)
    ax.set_xticks(range(0, len(dates_str), step))
    ax.set_xticklabels([dates_str[i] for i in range(0, len(dates_str), step)], rotation=30, ha='right')
    
    ax.set_ylabel(f"{agg.capitalize()} of {num_col}")
    ax.set_title(f"Time Series Trend: {num_col} over {date_col}")
    
    return {
        "id": f"ts_{date_col}_{num_col}",
        "title": f"{num_col} Trend Over Time",
        "type": "line",
        "image": fig_to_base64(fig),
        "description": f"Tracks the temporal trajectory of {num_col} across {date_col} aggregated by {freq}."
    }

def plot_scatter(df: pd.DataFrame, x_col: str, y_col: str, hue_col: Optional[str] = None) -> Optional[Dict[str, Any]]:
    """Generates scatter plot with trendline."""
    if not x_col or not y_col or x_col == y_col:
        return None
    if x_col not in df.columns or y_col not in df.columns:
        return None
        
    try:
        cols = [x_col, y_col]
        if hue_col and hue_col in df.columns and hue_col not in cols:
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
                ax.scatter(group[x_col], group[y_col], label=str(name), color=color, alpha=0.75, s=35, edgecolors='none', zorder=3)
            legend = ax.legend(frameon=True, facecolor=SURFACE_COLOR, edgecolor=GRID_COLOR, fontsize=8)
            if legend:
                for text in legend.get_texts():
                    text.set_color(TEXT_COLOR)
        else:
            ax.scatter(sub[x_col], sub[y_col], color='#3776AB', alpha=0.75, s=35, edgecolors='none', zorder=3)
            
        # Fit linear trendline if enough varied points
        try:
            if sub[x_col].nunique() > 1 and sub[y_col].nunique() > 1:
                z = np.polyfit(sub[x_col], sub[y_col], 1)
                p = np.poly1d(z)
                x_vals = np.linspace(sub[x_col].min(), sub[x_col].max(), 100)
                ax.plot(x_vals, p(x_vals), color='#2DD4A7', linestyle='--', linewidth=1.6, label='Trendline', zorder=4)
        except Exception:
            pass
            
        ax.set_xlabel(x_col)
        ax.set_ylabel(y_col)
        ax.set_title(f"Relationship: {x_col} vs. {y_col}")
        
        return {
            "id": f"scatter_{x_col}_{y_col}",
            "title": f"{x_col} vs. {y_col} Scatter Plot",
            "type": "scatter",
            "image": fig_to_base64(fig),
            "description": f"Examines correlation and clustering dynamics between {x_col} and {y_col}."
        }
    except Exception:
        plt.close('all')
        return None

def plot_donut(df: pd.DataFrame, cat_col: str) -> Optional[Dict[str, Any]]:
    """Generates a sleek donut chart for categories with <= 6 options."""
    if not cat_col or cat_col not in df.columns:
        return None
    try:
        counts = df[cat_col].dropna().value_counts()
        if len(counts) < 2 or len(counts) > 7:
            return None
        if counts.sum() <= 0:
            return None
            
        fig, ax = plt.subplots(figsize=(6.5, 4.8))
        fig.patch.set_facecolor(SURFACE_COLOR)
        ax.set_facecolor(SURFACE_COLOR)
        
        colors = [PALETTE[i % len(PALETTE)] for i in range(len(counts))]
        pie_result = ax.pie(
            counts.values,
            labels=[str(x) for x in counts.index],
            autopct='%1.1f%%',
            startangle=140,
            colors=colors,
            pctdistance=0.75,
            wedgeprops=dict(width=0.45, edgecolor=SURFACE_COLOR, linewidth=2)
        )
        texts = pie_result[1]
        autotexts = pie_result[2] if len(pie_result) > 2 else []
        
        for t in texts:
            t.set_color(TEXT_COLOR)
            t.set_fontsize(9)
        for at in autotexts:
            at.set_color('#ffffff')
            at.set_fontweight('bold')
            at.set_fontsize(8)
            
        ax.set_title(f"Proportion Share of {cat_col}", color=TEXT_COLOR, fontsize=12, fontweight='bold', pad=12)
        
        return {
            "id": f"donut_{cat_col}",
            "title": f"{cat_col} Proportion Share",
            "type": "pie",
            "image": fig_to_base64(fig),
            "description": f"Breakdown of proportional distribution for {cat_col}."
        }
    except Exception:
        plt.close('all')
        return None

def plot_box(df: pd.DataFrame, cat_col: str, num_col: str) -> Optional[Dict[str, Any]]:
    """Plots comparative box plots across categories."""
    if not cat_col or not num_col or cat_col == num_col:
        return None
    if cat_col not in df.columns or num_col not in df.columns:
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
        ax.set_ylabel(num_col)
        ax.set_title(f"{num_col} Variance across {cat_col}")
        ax.set_xticks(range(1, len(data_by_cat) + 1))
        ax.set_xticklabels([str(c) for c in top_cats[:len(data_by_cat)]], rotation=25, ha='right')
        
        return {
            "id": f"box_{cat_col}_{num_col}",
            "title": f"{num_col} Box Plot by {cat_col}",
            "type": "box",
            "image": fig_to_base64(fig),
            "description": f"Shows median, quartiles, and outliers of {num_col} across key {cat_col} groups."
        }
    except Exception:
        plt.close('all')
        return None

def auto_generate_gallery(df: pd.DataFrame, numerical_cols: List[str], categorical_cols: List[str], datetime_cols: List[str]) -> List[Dict[str, Any]]:
    """Intelligently composes the best 4 to 6 charts for any given dataset."""
    gallery = []
    
    # 1. Correlation Heatmap if at least 2 numerical cols
    if len(numerical_cols) >= 2:
        try:
            chart = plot_correlation_heatmap(df, numerical_cols)
            if chart:
                gallery.append(chart)
        except Exception:
            pass
            
    # 2. Time-Series Line if datetime and numeric col available
    if datetime_cols and numerical_cols:
        try:
            d_col = datetime_cols[0]
            n_col = numerical_cols[0]
            chart = plot_timeseries_line(df, d_col, n_col, agg='sum')
            if chart:
                gallery.append(chart)
        except Exception:
            pass
            
    # 3. Categorical Bar chart (with numeric aggregation if available)
    if categorical_cols:
        try:
            c_col = categorical_cols[0]
            n_col = numerical_cols[0] if numerical_cols else None
            chart = plot_categorical_bar(df, c_col, n_col, agg='sum' if n_col else 'count')
            if chart:
                gallery.append(chart)
        except Exception:
            pass
            
    # 4. Numerical Distribution Histogram
    if numerical_cols:
        try:
            n_col = numerical_cols[1] if len(numerical_cols) > 1 else numerical_cols[0]
            chart = plot_distribution_hist(df, n_col)
            if chart:
                gallery.append(chart)
        except Exception:
            pass
            
    # 5. Scatter Plot if 2+ numerical columns
    if len(numerical_cols) >= 2:
        try:
            # Find highest correlated pair of distinct columns
            corr_df = df[numerical_cols].apply(pd.to_numeric, errors='coerce').corr().abs()
            for c in corr_df.columns:
                corr_df.loc[c, c] = np.nan
            unstacked = corr_df.unstack().dropna()
            x_col, y_col = None, None
            if not unstacked.empty:
                max_pair = unstacked.idxmax()
                if isinstance(max_pair, tuple) and len(max_pair) == 2 and max_pair[0] != max_pair[1]:
                    x_col, y_col = max_pair
            if not x_col and len(numerical_cols) >= 2 and numerical_cols[0] != numerical_cols[1]:
                x_col, y_col = numerical_cols[0], numerical_cols[1]
                
            if x_col and y_col:
                hue = categorical_cols[0] if categorical_cols and df[categorical_cols[0]].nunique() <= 5 else None
                chart = plot_scatter(df, x_col, y_col, hue_col=hue)
                if chart:
                    gallery.append(chart)
        except Exception:
            pass
                
    # 6. Donut / Pie chart if categorical with low cardinality
    for c_col in categorical_cols:
        try:
            if 2 <= df[c_col].nunique() <= 6:
                chart = plot_donut(df, c_col)
                if chart:
                    gallery.append(chart)
                    break
        except Exception:
            pass
                
    # 7. Box Plot if categorical and numerical available
    if len(gallery) < 6 and categorical_cols and numerical_cols:
        try:
            chart = plot_box(df, categorical_cols[0], numerical_cols[0])
            if chart:
                gallery.append(chart)
        except Exception:
            pass
            
    return gallery
