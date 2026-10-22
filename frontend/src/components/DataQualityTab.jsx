import React, { useState } from 'react';
import { ShieldCheck, AlertTriangle, CheckCircle, Wand2 } from 'lucide-react';

export default function DataQualityTab({ sessionId, summary, onCleanComplete }) {
  if (!summary) return null;
  const { overview, quality_issues, columns, numerical_columns } = summary;

  const [cleaningAction, setCleaningAction] = useState('drop_duplicates');
  const [targetColumn, setTargetColumn] = useState(numerical_columns[0] || columns[0]?.name || '');
  const [isProcessing, setIsProcessing] = useState(false);
  const [cleanFeedback, setCleanFeedback] = useState(null);

  const handleExecuteClean = async () => {
    setIsProcessing(true);
    setCleanFeedback(null);

    try {
      const res = await fetch('/api/clean', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          action: cleaningAction,
          column: targetColumn || null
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
        const errDetail = data?.detail || (await res.text().catch(() => '')) || 'Cleaning operation failed';
        throw new Error(errDetail);
      }

      if (!data) {
        throw new Error('Received empty response from data cleaning engine.');
      }

      setCleanFeedback({
        type: 'success',
        message: data.action_desc || 'Dataset cleaned successfully.'
      });
      onCleanComplete(data);
    } catch (err) {
      setCleanFeedback({
        type: 'error',
        message: err.message
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const qScore = overview.quality_score;
  const scoreColor = qScore >= 80 ? 'var(--accent-emerald)' : qScore >= 60 ? 'var(--accent-amber)' : 'var(--accent-rose)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Quality Overview Score Card */}
      <div className="analytics-card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <ShieldCheck size={24} color={scoreColor} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>Data Hygiene & Integrity Audit</h2>
                <span className="badge badge-slate" style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)' }}>
                  Score: {qScore}/100
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Audited against missing values, row duplication, variance anomalies, and outlier skewness.
              </p>
            </div>
          </div>

          <div style={{ minWidth: '160px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '5px' }}>
              <span>Health Rating</span>
              <strong style={{ color: scoreColor }}>{qScore >= 80 ? 'Clean Baseline' : qScore >= 60 ? 'Moderate' : 'Needs Cleansing'}</strong>
            </div>
            <div style={{ height: '5px', background: 'var(--border-subtle)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${qScore}%`, background: scoreColor, transition: 'width 0.4s ease' }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Issues & Recommendations */}
      <div className="analytics-card" style={{ padding: '20px' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '14px' }}>
          Identified Quality Observations ({quality_issues.length})
        </h3>

        {quality_issues.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {quality_issues.map((issue, idx) => {
              const isHigh = issue.severity === 'high';
              const isMed = issue.severity === 'medium';
              const badgeClass = isHigh ? 'badge-rose' : isMed ? 'badge-amber' : 'badge-emerald';
              return (
                <div 
                  key={idx}
                  style={{
                    background: 'var(--bg-main)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-xs)',
                    padding: '14px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px'
                  }}
                >
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ marginTop: '2px' }}>
                      <AlertTriangle size={16} color={isHigh ? 'var(--accent-rose)' : isMed ? 'var(--accent-amber)' : 'var(--accent-emerald)'} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                        <span className={`badge ${badgeClass}`} style={{ fontSize: '0.65rem' }}>
                          {issue.severity}
                        </span>
                        <strong style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}>{issue.type}</strong>
                      </div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                        {issue.description}
                      </p>
                      <div style={{ fontSize: '0.78rem', color: 'var(--accent-blue)' }}>
                        <strong>Action:</strong> {issue.recommendation}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '14px', background: 'var(--accent-emerald-subtle)', border: '1px solid rgba(45, 212, 167, 0.3)', borderRadius: 'var(--radius-xs)', color: 'var(--accent-emerald)', fontSize: '0.85rem' }}>
            <CheckCircle size={18} />
            <span>Zero critical data hygiene issues detected. The dataset is structurally clean and complete!</span>
          </div>
        )}
      </div>

      {/* Interactive Data Cleaning Console */}
      <div className="analytics-card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-xs)', background: 'var(--accent-emerald-subtle)', border: '1px solid rgba(45, 212, 167, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Wand2 size={16} color="var(--accent-emerald)" />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>Interactive Cleaning Pipeline</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Execute in-memory sanitization transformations. The original uploaded dataset remains untouched.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '12px',
          background: 'var(--bg-main)',
          padding: '14px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-subtle)',
          marginBottom: '14px'
        }}>
          {/* Cleaning Action Selection */}
          <div>
            <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Cleaning Operation
            </label>
            <select
              id="select-clean-action"
              value={cleaningAction}
              onChange={(e) => setCleaningAction(e.target.value)}
              style={{ width: '100%', padding: '7px 10px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)', color: 'var(--text-main)', fontSize: '0.82rem' }}
            >
              <option value="drop_duplicates">Deduplicate Dataset (Drop Duplicates)</option>
              <option value="drop_missing">Drop Incomplete Rows (NaN)</option>
              <option value="impute_mean">Impute Missing with Column Mean</option>
              <option value="impute_median">Impute Missing with Column Median</option>
              <option value="impute_mode">Impute Missing with Column Mode</option>
              <option value="remove_outliers">Filter Outliers via IQR (1.5x)</option>
              <option value="drop_column">Drop Column</option>
            </select>
          </div>

          {/* Target Column (if applicable) */}
          {cleaningAction !== 'drop_duplicates' && (
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Target Variable
              </label>
              <select
                id="select-clean-column"
                value={targetColumn}
                onChange={(e) => setTargetColumn(e.target.value)}
                style={{ width: '100%', padding: '7px 10px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)', color: 'var(--text-main)', fontSize: '0.82rem' }}
              >
                {cleaningAction === 'impute_mean' || cleaningAction === 'impute_median' || cleaningAction === 'remove_outliers'
                  ? numerical_columns.map((col) => <option key={col} value={col}>{col} (numeric)</option>)
                  : columns.map((col) => <option key={col.name} value={col.name}>{col.name}</option>)
                }
              </select>
            </div>
          )}

          {/* Execute Button */}
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button
              id="btn-execute-clean"
              className="btn btn-outline-emerald"
              onClick={handleExecuteClean}
              disabled={isProcessing}
              style={{ width: '100%', padding: '8px 14px' }}
            >
              {isProcessing ? <div className="spinner" style={{ width: '14px', height: '14px' }}></div> : <Wand2 size={14} />}
              <span>Apply Operation</span>
            </button>
          </div>
        </div>

        {/* Clean Feedback Banner */}
        {cleanFeedback && (
          <div style={{
            padding: '10px 14px',
            borderRadius: 'var(--radius-xs)',
            fontSize: '0.82rem',
            background: cleanFeedback.type === 'success' ? 'var(--accent-emerald-subtle)' : 'rgba(244, 63, 94, 0.08)',
            border: `1px solid ${cleanFeedback.type === 'success' ? 'rgba(45, 212, 167, 0.35)' : 'rgba(244, 63, 94, 0.3)'}`,
            color: cleanFeedback.type === 'success' ? 'var(--accent-emerald)' : '#FB7185',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            {cleanFeedback.type === 'success' ? <CheckCircle size={15} /> : <AlertTriangle size={15} />}
            <span>{cleanFeedback.message}</span>
          </div>
        )}
      </div>
    </div>
  );
}
