import React from 'react';
import { Sparkles, CheckCircle, AlertTriangle, Info, Terminal } from 'lucide-react';

export default function InsightsTab({ summary }) {
  if (!summary) return null;
  const { insights, correlation, statistics, overview } = summary;

  const renderBadgeIcon = (level) => {
    switch (level) {
      case 'positive':
        return <CheckCircle size={14} color="var(--accent-emerald)" />;
      case 'warning':
        return <AlertTriangle size={14} color="var(--accent-amber)" />;
      case 'danger':
        return <AlertTriangle size={14} color="var(--accent-rose)" />;
      default:
        return <Info size={14} color="var(--accent-blue)" />;
    }
  };

  const getBorderColor = (level) => {
    switch (level) {
      case 'positive': return 'var(--accent-emerald)';
      case 'warning': return 'var(--accent-amber)';
      case 'danger': return 'var(--accent-rose)';
      default: return 'var(--accent-blue)';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Executive Summary Card */}
      <div className="analytics-card" style={{ padding: '20px', borderLeft: '3px solid var(--accent-blue)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Terminal size={16} color="var(--accent-blue)" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>Executive Statistical Synthesis</h2>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Deterministic data findings derived from Pandas & NumPy distribution modeling.
            </p>
          </div>
        </div>

        <p style={{ fontSize: '0.88rem', lineHeight: '1.6', color: 'var(--text-main)', marginBottom: '14px' }}>
          Evaluated <strong>{overview.total_rows.toLocaleString()} records</strong> across <strong>{overview.total_columns} variables</strong>.
          The dataset holds a Quality Index of <strong>{overview.quality_score}/100</strong>, with 
          {overview.total_missing === 0 ? " zero missing values" : ` ${overview.total_missing.toLocaleString()} missing cells (${overview.missing_pct}%)`} 
          and {overview.duplicate_rows === 0 ? " no duplicate rows" : ` ${overview.duplicate_rows.toLocaleString()} duplicate entries`}.
        </p>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <div style={{ padding: '4px 10px', background: 'var(--bg-main)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)', fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            ✓ Correlation ≠ Causation
          </div>
          <div style={{ padding: '4px 10px', background: 'var(--bg-main)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)', fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            ✓ IQR 1.5x outlier rule
          </div>
          <div style={{ padding: '4px 10px', background: 'var(--bg-main)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)', fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            ✓ Fisher-Pearson skewness
          </div>
        </div>
      </div>

      {/* Grid of Synthesized Findings */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>
            Discovered Trends & Patterns ({insights.length})
          </h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '14px' }}>
          {insights.map((item, idx) => (
            <div 
              key={idx} 
              className="analytics-card" 
              style={{ 
                padding: '16px', 
                borderLeft: `3px solid ${getBorderColor(item.level)}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {renderBadgeIcon(item.level)}
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: getBorderColor(item.level), letterSpacing: '0.04em', fontFamily: 'var(--font-mono)' }}>
                      {item.badge}
                    </span>
                  </div>
                  {item.metric && (
                    <span className="badge badge-slate" style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)' }}>
                      {item.metric}
                    </span>
                  )}
                </div>

                <h4 style={{ fontSize: '0.94rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-main)' }}>
                  {item.title}
                </h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Numerical Correlation Matrix Table */}
      {correlation && correlation.columns && correlation.columns.length >= 2 && (
        <div className="analytics-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>
                Pearson Correlation Coefficient Matrix
              </h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Values range from -1.0 (inverse association) to +1.0 (direct association).
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px', fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'var(--accent-blue)' }}></span> Positive (&gt; 0.5)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'var(--accent-rose)' }}></span> Negative (&lt; -0.5)
              </span>
            </div>
          </div>

          <div className="custom-table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ background: '#090F1B' }}>Metric</th>
                  {correlation.columns.map((c) => (
                    <th key={c} style={{ textAlign: 'center' }}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {correlation.columns.map((rowCol, rIdx) => (
                  <tr key={rowCol}>
                    <td style={{ fontWeight: 600, color: 'var(--text-main)', background: '#090F1B', fontSize: '0.8rem' }}>{rowCol}</td>
                    {correlation.columns.map((colCol, cIdx) => {
                      const val = correlation.matrix[rIdx][cIdx];
                      const isSelf = rIdx === cIdx;
                      let cellBg = 'transparent';
                      let cellColor = 'var(--text-main)';
                      if (!isSelf) {
                        if (val > 0.5) cellBg = 'rgba(55, 118, 171, 0.22)';
                        else if (val < -0.5) cellBg = 'rgba(244, 63, 94, 0.22)';
                      } else {
                        cellColor = 'var(--text-dim)';
                      }
                      return (
                        <td key={colCol} style={{ textAlign: 'center', background: cellBg, color: cellColor, fontFamily: 'var(--font-mono)', fontWeight: Math.abs(val) > 0.5 ? 600 : 400, fontSize: '0.8rem' }}>
                          {val.toFixed(2)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
