import React, { useState, useEffect } from 'react';
import { Download, Maximize2, X, Sliders, Play, AlertCircle, BarChart2, Sparkles } from 'lucide-react';

export default function VisualizationsTab({ sessionId, charts, columnsInfo, numericalCols, categoricalCols }) {
  const [activeModalChart, setActiveModalChart] = useState(null);
  
  // Clean column lists excluding IDs for sensible defaults
  const isIdColumn = (colName) => {
    const n = String(colName || '').toLowerCase().trim();
    return /(^|_)id$|code$|key$|ref$|^id$|uuid$|serial$|^no$/.test(n);
  };

  const trueCategories = categoricalCols.filter((c) => !isIdColumn(c));
  const trueNumerics = numericalCols.filter((c) => !isIdColumn(c));

  // Custom chart builder state with sensible non-ID defaults
  const [chartType, setChartType] = useState('bar');
  const [xCol, setXCol] = useState(trueCategories[0] || categoricalCols[0] || columnsInfo[0]?.name || '');
  const [yCol, setYCol] = useState(trueNumerics[0] || numericalCols[0] || '');
  const [aggMethod, setAggMethod] = useState('mean'); // Default to Mean (Average) instead of Sum to avoid bias
  const [hueCol, setHueCol] = useState('');
  const [customChartResult, setCustomChartResult] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [customError, setCustomError] = useState(null);

  // Keyboard Escape listener & scroll lock for modal
  useEffect(() => {
    if (!activeModalChart) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveModalChart(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [activeModalChart]);

  const handleDownloadChart = (chart) => {
    const link = document.createElement('a');
    link.href = chart.image;
    link.download = `${chart.id || 'chart'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Detect Unsuitable Chart Configurations
  const detectUnsuitableConfig = () => {
    if (isIdColumn(xCol)) {
      return {
        isUnsuitable: true,
        reason: `'${xCol}' is a unique record identifier (ID), not a category or metric. Plotting hundreds of individual ID numbers creates an unreadable, crowded visual.`,
        suggestion: trueCategories[0] ? `Switch X variable to '${trueCategories[0]}'` : 'Choose a category with shared groups.',
        fixAction: () => setXCol(trueCategories[0] || '')
      };
    }
    if (yCol && isIdColumn(yCol)) {
      return {
        isUnsuitable: true,
        reason: `'${yCol}' contains identification numbers. Applying mathematical formulas (sums, averages) to serial numbers or ID keys produces meaningless calculations.`,
        suggestion: trueNumerics[0] ? `Switch Y metric to '${trueNumerics[0]}'` : 'Choose a measurable metric.',
        fixAction: () => setYCol(trueNumerics[0] || '')
      };
    }
    if (chartType === 'pie') {
      const meta = columnsInfo.find((c) => c.name === xCol);
      if (meta && meta.unique_count > 8) {
        return {
          isUnsuitable: true,
          reason: `Pie charts with more than 8 slices (${meta.unique_count} in '${xCol}') become cluttered and difficult to read.`,
          suggestion: 'Switch to a Bar Chart to rank these categories clearly.',
          fixAction: () => setChartType('bar')
        };
      }
    }
    return null;
  };

  const unsuitableWarning = detectUnsuitableConfig();

  const handleGenerateCustomChart = async (overrideParams = null) => {
    const params = overrideParams || {
      chart_type: chartType,
      x_col: xCol,
      y_col: yCol || null,
      agg: aggMethod,
      hue_col: hueCol || null
    };

    if (!params.x_col) {
      setCustomError('Please choose a variable for the chart.');
      return;
    }
    setCustomError(null);
    setIsGenerating(true);

    try {
      const res = await fetch('/api/custom-chart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          chart_type: params.chart_type,
          x_col: params.x_col,
          y_col: params.y_col || null,
          agg: params.agg || 'mean',
          hue_col: params.hue_col || null
        })
      });

      let data = null;
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        try {
          data = await res.json();
        } catch {
          data = null;
        }
      }

      if (!res.ok) {
        const errDetail = data?.detail || (await res.text().catch(() => '')) || 'Failed to generate figure.';
        throw new Error(errDetail);
      }

      if (!data) {
        throw new Error('Received empty response from chart engine.');
      }

      setCustomChartResult(data);
    } catch (err) {
      setCustomError(err.message || 'An error occurred while generating figure.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Quick Suggested Chart Presets (Tailored specifically for Construction dataset)
  const columnNames = columnsInfo.map((c) => c.name);
  const isConstructionData = columnNames.includes('Building_Type') || columnNames.includes('Actual_Total_Cost_INR');

  const suggestedCharts = isConstructionData ? [
    {
      title: 'Average Construction Cost by Building Type',
      type: 'bar',
      x_col: 'Building_Type',
      y_col: 'Actual_Total_Cost_INR',
      agg: 'mean'
    },
    {
      title: 'Number of Floors Distribution',
      type: 'histogram',
      x_col: 'Floors',
      y_col: null,
      agg: 'count'
    },
    {
      title: 'Built-Up Area vs. Construction Cost',
      type: 'scatter',
      x_col: 'Built_Up_Area_Sqm',
      y_col: 'Actual_Total_Cost_INR',
      hue_col: 'Building_Type'
    },
    {
      title: 'Construction Delay Distribution',
      type: 'histogram',
      x_col: 'Delay_Days',
      y_col: null,
      agg: 'count'
    },
    {
      title: 'Material Usage Comparison (Steel by Type)',
      type: 'bar',
      x_col: 'Building_Type',
      y_col: 'Steel_Used_Kg',
      agg: 'mean'
    }
  ] : [
    {
      title: `Average ${trueNumerics[0] || 'Metric'} by ${trueCategories[0] || 'Category'}`,
      type: 'bar',
      x_col: trueCategories[0] || categoricalCols[0],
      y_col: trueNumerics[0] || numericalCols[0],
      agg: 'mean'
    },
    {
      title: `${trueNumerics[0] || 'Primary Metric'} Distribution`,
      type: 'histogram',
      x_col: trueNumerics[0] || numericalCols[0],
      y_col: null,
      agg: 'count'
    }
  ];

  const applySuggestedChart = (preset) => {
    setChartType(preset.type);
    setXCol(preset.x_col);
    setYCol(preset.y_col || '');
    setAggMethod(preset.agg || 'mean');
    setHueCol(preset.hue_col || '');
    handleGenerateCustomChart(preset);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Curated Headline Visual Figures */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Curated Visual Figures ({charts.length})
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Clean, publication-ready graphics automatically generated with beginner-friendly explanations.
            </p>
          </div>
          <span className="badge badge-emerald">Rendered High-Res</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '16px' }}>
          {charts.map((chart) => (
            <div key={chart.id} className="analytics-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="badge badge-slate" style={{ fontSize: '0.65rem' }}>{chart.type}</span>
                    <h3 style={{ fontSize: '0.96rem', fontWeight: 600, color: 'var(--text-main)' }}>{chart.title}</h3>
                  </div>

                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setActiveModalChart(chart)}
                      aria-label={`Enlarge figure: ${chart.title}`}
                      style={{ minHeight: '30px', padding: '4px 8px' }}
                    >
                      <Maximize2 size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleDownloadChart(chart)}
                      aria-label={`Download PNG: ${chart.title}`}
                      style={{ minHeight: '30px', padding: '4px 8px' }}
                    >
                      <Download size={13} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Chart Graphic Render */}
                <div 
                  role="button"
                  tabIndex={0}
                  aria-label={`Click to expand figure: ${chart.title}`}
                  style={{
                    background: 'var(--bg-main)',
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    border: '1px solid var(--border-subtle)',
                    outline: 'none'
                  }}
                  onClick={() => setActiveModalChart(chart)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setActiveModalChart(chart)}
                >
                  <img
                    src={chart.image}
                    alt={chart.title}
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                    loading="lazy"
                  />
                </div>
              </div>

              <div style={{ marginTop: '12px', fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: '1.45' }}>
                {chart.description}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Interactive Custom Chart Studio */}
      <div className="analytics-card" style={{ padding: '22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-xs)', background: 'var(--accent-primary-subtle)', border: '1px solid var(--accent-primary-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sliders size={16} color="var(--accent-primary)" aria-hidden="true" />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>Custom Chart Studio</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Choose variables to generate tailored charts. Unique identifiers (IDs) are excluded from arithmetic formulas.
            </p>
          </div>
        </div>

        {/* Suggested Quick-Render Charts */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            <Sparkles size={13} color="var(--accent-primary)" aria-hidden="true" />
            <span>Recommended Charts for this Dataset:</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {suggestedCharts.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                className="btn btn-secondary"
                onClick={() => applySuggestedChart(preset)}
                style={{ fontSize: '0.78rem', minHeight: '32px', padding: '4px 12px' }}
              >
                <span>{preset.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Unsuitable Configuration Warning Alert */}
        {unsuitableWarning && (
          <div 
            role="alert"
            style={{
              padding: '12px 16px',
              background: 'var(--accent-amber-subtle)',
              border: '1px solid var(--accent-amber-border)',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '12px'
            }}
          >
            <div style={{ display: 'flex', gap: '10px' }}>
              <AlertCircle size={18} color="var(--accent-amber)" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
              <div>
                <strong style={{ color: 'var(--text-main)', fontSize: '0.86rem' }}>Unsuitable Chart Configuration Detected</strong>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px', lineHeight: '1.45' }}>
                  {unsuitableWarning.reason}
                </p>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={unsuitableWarning.fixAction}
              style={{ minHeight: '30px', fontSize: '0.74rem', padding: '4px 10px', flexShrink: 0 }}
            >
              {unsuitableWarning.suggestion}
            </button>
          </div>
        )}

        {/* Builder Inputs Controls */}
        <form onSubmit={(e) => { e.preventDefault(); handleGenerateCustomChart(); }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
            background: 'var(--bg-main)',
            padding: '16px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-subtle)',
            marginBottom: '16px'
          }}>
            {/* Chart Type */}
            <div>
              <label htmlFor="select-chart-type" style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Chart Type
              </label>
              <select
                id="select-chart-type"
                className="form-select"
                value={chartType}
                onChange={(e) => setChartType(e.target.value)}
              >
                <option value="bar">Bar Chart (Comparisons)</option>
                <option value="histogram">Histogram (Spread & Distribution)</option>
                <option value="scatter">Scatter Plot (Two Numeric Variables)</option>
                <option value="line">Line Chart (Trends over Time)</option>
                <option value="box">Box Plot (Quartile Variance)</option>
                <option value="pie">Pie Chart (Proportional Share)</option>
              </select>
            </div>

            {/* X Axis Column */}
            <div>
              <label htmlFor="select-chart-x" style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                X Variable (Category or Metric)
              </label>
              <select
                id="select-chart-x"
                className="form-select"
                value={xCol}
                onChange={(e) => setXCol(e.target.value)}
              >
                <optgroup label="Categories & Groups">
                  {trueCategories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </optgroup>
                <optgroup label="Numerical Metrics">
                  {trueNumerics.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </optgroup>
                {categoricalCols.filter((c) => isIdColumn(c)).length > 0 && (
                  <optgroup label="Identifier Codes (Not Recommended)">
                    {categoricalCols.filter((c) => isIdColumn(c)).map((c) => (
                      <option key={c} value={c}>⚠️ {c} (Record ID)</option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            {/* Y Axis Column (if applicable) */}
            {chartType !== 'histogram' && chartType !== 'pie' && (
              <div>
                <label htmlFor="select-chart-y" style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Y Metric (Amount / Measure)
                </label>
                <select
                  id="select-chart-y"
                  className="form-select"
                  value={yCol}
                  onChange={(e) => setYCol(e.target.value)}
                >
                  <option value="">None (Count Observations)</option>
                  <optgroup label="Numerical Measures">
                    {trueNumerics.map((col) => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </optgroup>
                </select>
              </div>
            )}

            {/* Aggregation */}
            {yCol && (chartType === 'bar' || chartType === 'line') && (
              <div>
                <label htmlFor="select-chart-agg" style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Calculation (Aggregation)
                </label>
                <select
                  id="select-chart-agg"
                  className="form-select"
                  value={aggMethod}
                  onChange={(e) => setAggMethod(e.target.value)}
                >
                  <option value="mean">Average (Mean) - Recommended</option>
                  <option value="sum">Total (Sum)</option>
                  <option value="count">Count Observations</option>
                </select>
              </div>
            )}

            {/* Category Hue for Scatter */}
            {chartType === 'scatter' && (
              <div>
                <label htmlFor="select-chart-hue" style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Color Grouping (Hue)
                </label>
                <select
                  id="select-chart-hue"
                  className="form-select"
                  value={hueCol}
                  onChange={(e) => setHueCol(e.target.value)}
                >
                  <option value="">None (Single Color)</option>
                  {trueCategories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Action Button */}
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button
                id="btn-generate-custom-chart"
                type="submit"
                className="btn btn-primary"
                disabled={isGenerating}
                style={{ width: '100%' }}
                aria-label="Render figure"
              >
                {isGenerating ? <span className="spinner" style={{ width: '14px', height: '14px' }} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                <span>{isGenerating ? 'Rendering...' : 'Render Figure'}</span>
              </button>
            </div>
          </div>
        </form>

        {/* Custom Error if any */}
        {customError && (
          <div 
            role="alert"
            style={{ padding: '10px 14px', background: 'var(--accent-rose-subtle)', border: '1px solid var(--accent-rose-border)', borderRadius: 'var(--radius-sm)', color: '#FDA4AF', fontSize: '0.82rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <AlertCircle size={15} aria-hidden="true" />
            <span>{customError}</span>
          </div>
        )}

        {/* Custom Result Container */}
        {customChartResult ? (
          <div className="animate-fade-in" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)' }}>{customChartResult.title}</h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{customChartResult.description}</p>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleDownloadChart(customChartResult)}
                style={{ minHeight: '32px', fontSize: '0.78rem' }}
                aria-label="Save custom chart PNG"
              >
                <Download size={13} aria-hidden="true" />
                <span>Save PNG</span>
              </button>
            </div>

            <div style={{ textAlign: 'center', background: 'var(--bg-main)', borderRadius: 'var(--radius-xs)', padding: '10px', overflow: 'hidden' }}>
              <img
                src={customChartResult.image}
                alt={customChartResult.title || 'Custom rendered chart'}
                style={{ maxWidth: '100%', height: 'auto', borderRadius: 'var(--radius-xs)' }}
              />
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '24px 16px', color: 'var(--text-dim)', fontSize: '0.82rem' }}>
            <BarChart2 size={24} style={{ margin: '0 auto 8px', opacity: 0.5 }} aria-hidden="true" />
            <p>Select variables above or click a recommended chart to generate a visual graphic instantly.</p>
          </div>
        )}
      </div>

      {/* 3. Fullscreen Zoom Modal */}
      {activeModalChart && (
        <div 
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={activeModalChart.title}
          onClick={() => setActiveModalChart(null)}
        >
          <div 
            className="modal-dialog"
            style={{ maxWidth: '880px', padding: '20px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>{activeModalChart.title}</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{activeModalChart.description}</p>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleDownloadChart(activeModalChart)}
                  style={{ minHeight: '32px', fontSize: '0.78rem' }}
                  aria-label="Download high-resolution image"
                >
                  <Download size={13} aria-hidden="true" />
                  <span>Download High-Res PNG</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setActiveModalChart(null)}
                  style={{ minHeight: '32px', padding: '6px 10px' }}
                  aria-label="Close enlarged figure (Press Escape)"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div style={{ background: 'var(--bg-main)', borderRadius: 'var(--radius-sm)', padding: '10px', textAlign: 'center' }}>
              <img
                src={activeModalChart.image}
                alt={activeModalChart.title}
                style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
