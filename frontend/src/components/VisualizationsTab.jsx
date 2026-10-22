import React, { useState } from 'react';
import { Download, Maximize2, X, Sliders, Play, AlertCircle, BarChart2 } from 'lucide-react';

export default function VisualizationsTab({ sessionId, charts, columnsInfo, numericalCols, categoricalCols }) {
  const [activeModalChart, setActiveModalChart] = useState(null);
  
  // Custom chart builder state
  const [chartType, setChartType] = useState('bar');
  const [xCol, setXCol] = useState(categoricalCols[0] || columnsInfo[0]?.name || '');
  const [yCol, setYCol] = useState(numericalCols[0] || '');
  const [aggMethod, setAggMethod] = useState('sum');
  const [hueCol, setHueCol] = useState('');
  const [customChartResult, setCustomChartResult] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [customError, setCustomError] = useState(null);

  const handleDownloadChart = (chart) => {
    const link = document.createElement('a');
    link.href = chart.image;
    link.download = `${chart.id || 'chart'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleGenerateCustomChart = async () => {
    if (!xCol) {
      setCustomError('Please select an X column.');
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
          chart_type: chartType,
          x_col: xCol,
          y_col: yCol || null,
          agg: aggMethod,
          hue_col: hueCol || null
        })
      });

      let data = null;
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        try {
          data = await res.json();
        } catch (_) {
          data = null;
        }
      }

      if (!res.ok) {
        const errDetail = data?.detail || (await res.text().catch(() => '')) || 'Failed to generate chart';
        throw new Error(errDetail);
      }

      if (!data) {
        throw new Error('Received empty response from chart engine.');
      }

      setCustomChartResult(data);
    } catch (err) {
      setCustomError(err.message || 'An error occurred generating chart.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* 1. Automated Matplotlib Gallery Section */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Matplotlib Statistical Figures
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Automatically selected and rendered using Matplotlib backend engine.
            </p>
          </div>
          <span className="badge badge-emerald">{charts.length} Charts Rendered</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '16px' }}>
          {charts.map((chart) => (
            <div key={chart.id} className="analytics-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="badge badge-slate" style={{ fontSize: '0.65rem' }}>{chart.type}</span>
                    <h3 style={{ fontSize: '0.94rem', fontWeight: 600, color: 'var(--text-main)' }}>{chart.title}</h3>
                  </div>

                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      className="btn btn-secondary"
                      onClick={() => setActiveModalChart(chart)}
                      title="Enlarge Figure"
                      style={{ padding: '5px 7px' }}
                    >
                      <Maximize2 size={13} />
                    </button>
                    <button
                      className="btn btn-secondary"
                      onClick={() => handleDownloadChart(chart)}
                      title="Download PNG"
                      style={{ padding: '5px 7px' }}
                    >
                      <Download size={13} />
                    </button>
                  </div>
                </div>

                {/* Chart Graphic Render */}
                <div 
                  style={{
                    background: 'var(--bg-main)',
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    border: '1px solid var(--border-subtle)'
                  }}
                  onClick={() => setActiveModalChart(chart)}
                >
                  <img
                    src={chart.image}
                    alt={chart.title}
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                  />
                </div>
              </div>

              <div style={{ marginTop: '10px', fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                {chart.description}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Interactive Custom Matplotlib Chart Builder */}
      <div className="analytics-card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sliders size={16} color="var(--accent-blue)" />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>Custom Chart Explorer</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Configure custom dimensions, aggregations, and variable pairings to render dedicated Matplotlib figures.
            </p>
          </div>
        </div>

        {/* Builder Inputs Controls */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '12px',
          background: 'var(--bg-main)',
          padding: '14px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-subtle)',
          marginBottom: '16px'
        }}>
          {/* Chart Type */}
          <div>
            <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Chart Type
            </label>
            <select
              id="select-chart-type"
              value={chartType}
              onChange={(e) => setChartType(e.target.value)}
              style={{ width: '100%', padding: '7px 10px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)', color: 'var(--text-main)', fontSize: '0.82rem' }}
            >
              <option value="bar">Bar Chart</option>
              <option value="line">Line / Trend Chart</option>
              <option value="scatter">Scatter Plot</option>
              <option value="histogram">Histogram Distribution</option>
              <option value="box">Box Plot Variance</option>
              <option value="pie">Pie / Donut Share</option>
            </select>
          </div>

          {/* X Axis Column */}
          <div>
            <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              X Variable / Group
            </label>
            <select
              id="select-chart-x"
              value={xCol}
              onChange={(e) => setXCol(e.target.value)}
              style={{ width: '100%', padding: '7px 10px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)', color: 'var(--text-main)', fontSize: '0.82rem' }}
            >
              {columnsInfo.map((c) => (
                <option key={c.name} value={c.name}>{c.name} ({c.type})</option>
              ))}
            </select>
          </div>

          {/* Y Axis Column (if applicable) */}
          {chartType !== 'histogram' && chartType !== 'pie' && (
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Y Metric (Numeric)
              </label>
              <select
                id="select-chart-y"
                value={yCol}
                onChange={(e) => setYCol(e.target.value)}
                style={{ width: '100%', padding: '7px 10px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)', color: 'var(--text-main)', fontSize: '0.82rem' }}
              >
                <option value="">None (Count Records)</option>
                {numericalCols.map((col) => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </select>
            </div>
          )}

          {/* Aggregation */}
          {yCol && (chartType === 'bar' || chartType === 'line') && (
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Aggregation
              </label>
              <select
                id="select-chart-agg"
                value={aggMethod}
                onChange={(e) => setAggMethod(e.target.value)}
                style={{ width: '100%', padding: '7px 10px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)', color: 'var(--text-main)', fontSize: '0.82rem' }}
              >
                <option value="sum">Sum</option>
                <option value="mean">Mean (Average)</option>
                <option value="count">Record Count</option>
              </select>
            </div>
          )}

          {/* Hue Column for Scatter */}
          {chartType === 'scatter' && (
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Category Hue
              </label>
              <select
                value={hueCol}
                onChange={(e) => setHueCol(e.target.value)}
                style={{ width: '100%', padding: '7px 10px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)', color: 'var(--text-main)', fontSize: '0.82rem' }}
              >
                <option value="">None (Single Color)</option>
                {categoricalCols.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}

          {/* Action Button */}
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button
              id="btn-generate-custom-chart"
              className="btn btn-primary"
              onClick={handleGenerateCustomChart}
              disabled={isGenerating}
              style={{ width: '100%', padding: '8px 14px' }}
            >
              {isGenerating ? <div className="spinner" style={{ width: '14px', height: '14px' }}></div> : <Play size={14} />}
              <span>Render Chart</span>
            </button>
          </div>
        </div>

        {/* Custom Error if any */}
        {customError && (
          <div style={{ padding: '10px 14px', background: 'rgba(244, 63, 94, 0.08)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: 'var(--radius-sm)', color: '#FB7185', fontSize: '0.82rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={15} />
            <span>{customError}</span>
          </div>
        )}

        {/* Custom Result Container */}
        {customChartResult && (
          <div className="animate-fade-in" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <div>
                <h4 style={{ fontSize: '0.98rem', fontWeight: 600, color: 'var(--text-main)' }}>{customChartResult.title}</h4>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{customChartResult.description}</p>
              </div>
              <button
                className="btn btn-secondary"
                onClick={() => handleDownloadChart(customChartResult)}
                style={{ fontSize: '0.78rem', padding: '6px 12px' }}
              >
                <Download size={13} />
                <span>Save PNG</span>
              </button>
            </div>

            <div style={{ textAlign: 'center', background: 'var(--bg-main)', borderRadius: 'var(--radius-xs)', padding: '8px', overflow: 'hidden' }}>
              <img
                src={customChartResult.image}
                alt="Custom Chart"
                style={{ maxWidth: '100%', height: 'auto', borderRadius: 'var(--radius-xs)' }}
              />
            </div>
          </div>
        )}
      </div>

      {/* 3. Fullscreen Zoom Modal */}
      {activeModalChart && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(11, 18, 32, 0.88)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px'
        }} onClick={() => setActiveModalChart(null)}>
          <div 
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-hover)',
              borderRadius: 'var(--radius-md)',
              maxWidth: '880px',
              width: '100%',
              padding: '20px',
              boxShadow: 'var(--shadow-lg)',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>{activeModalChart.title}</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{activeModalChart.description}</p>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  className="btn btn-primary"
                  onClick={() => handleDownloadChart(activeModalChart)}
                  style={{ fontSize: '0.78rem' }}
                >
                  <Download size={13} />
                  <span>Download High-Res PNG</span>
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => setActiveModalChart(null)}
                  style={{ padding: '6px 8px' }}
                >
                  <X size={16} />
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
