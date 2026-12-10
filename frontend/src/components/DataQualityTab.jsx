import React, { useState } from 'react';
import { ShieldCheck, AlertTriangle, CheckCircle, Wand2, ArrowRight } from 'lucide-react';

export default function DataQualityTab({ sessionId, summary, onCleanComplete }) {
  // Always invoke hooks at the top level
  const [cleaningAction, setCleaningAction] = useState('drop_duplicates');
  const [targetColumn, setTargetColumn] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [cleanFeedback, setCleanFeedback] = useState(null);

  if (!summary) return null;
  const { overview, quality_issues, columns, numerical_columns } = summary;

  const totalRecords = overview.total_records ?? overview.total_rows ?? 0;
  const missingValues = overview.missing_values ?? overview.total_missing ?? 0;
  const duplicateRecords = overview.duplicate_records ?? overview.duplicate_rows ?? 0;
  const completeRecords = overview.complete_records ?? (totalRecords - Math.min(totalRecords, missingValues));
  const completePct = overview.complete_records_pct ?? (totalRecords > 0 ? Math.round((completeRecords / totalRecords) * 100) : 100);

  // Selected column fallback (excluding IDs)
  const isIdColumn = (colName) => /(^|_)id$|code$|key$|ref$|^id$|uuid$|serial$|^no$/i.test(colName || '');
  const cleanNumerics = (numerical_columns || []).filter((c) => !isIdColumn(c));
  const effectiveColumn = targetColumn || (cleanNumerics.length > 0 ? cleanNumerics[0] : (columns[0]?.name || ''));

  const handleExecuteClean = async (e) => {
    e?.preventDefault();
    setIsProcessing(true);
    setCleanFeedback(null);

    try {
      const res = await fetch('/api/clean', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          action: cleaningAction,
          column: cleaningAction === 'drop_duplicates' ? null : effectiveColumn
        })
      });

      let data = null;
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        try {
          data = await res.json();
        } catch (jsonErr) {
          console.debug('JSON parse failed:', jsonErr);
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
        message: err.message || 'Failed to complete cleaning operation.'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const isClean = missingValues === 0 && duplicateRecords === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      
      {/* 1. Core Health & Metrics Breakdown */}
      <div className="analytics-card" style={{ padding: '22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: 'var(--radius-sm)', background: isClean ? 'var(--accent-emerald-subtle)' : 'var(--accent-amber-subtle)', border: `1px solid ${isClean ? 'var(--accent-emerald-border)' : 'var(--accent-amber-border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldCheck size={22} color={isClean ? 'var(--accent-emerald)' : 'var(--accent-amber)'} aria-hidden="true" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>Dataset Integrity & Health</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Plain-English inspection of completeness and potential data anomalies.
              </p>
            </div>
          </div>
          <span className={`badge ${isClean ? 'badge-emerald' : 'badge-amber'}`} style={{ fontSize: '0.75rem' }}>
            {isClean ? '100% Clean Baseline' : 'Needs Review'}
          </span>
        </div>

        {/* 4 Simple Metrics Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          <div style={{ background: 'var(--bg-main)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)', padding: '12px 14px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>1. Total Records</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-main)', fontFamily: 'var(--font-mono)' }}>{totalRecords.toLocaleString()}</div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', marginTop: '2px' }}>Total rows recorded.</div>
          </div>

          <div style={{ background: 'var(--bg-main)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)', padding: '12px 14px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>2. Missing Values</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: missingValues > 0 ? 'var(--accent-amber)' : 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>
              {missingValues.toLocaleString()}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', marginTop: '2px' }}>{missingValues === 0 ? 'Zero blank cells.' : 'Empty cells needing data.'}</div>
          </div>

          <div style={{ background: 'var(--bg-main)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)', padding: '12px 14px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>3. Duplicate Records</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: duplicateRecords > 0 ? 'var(--accent-rose)' : 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>
              {duplicateRecords.toLocaleString()}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', marginTop: '2px' }}>{duplicateRecords === 0 ? 'No repeated rows.' : 'Identical duplicate rows.'}</div>
          </div>

          <div style={{ background: 'var(--bg-main)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)', padding: '12px 14px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>4. Complete Records</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>
              {completeRecords.toLocaleString()} ({completePct}%)
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', marginTop: '2px' }}>Rows with 100% data filled.</div>
          </div>
        </div>
      </div>

      {/* 2. Issues & Practical Recommendations */}
      <div className="analytics-card" style={{ padding: '22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>
            Quality Findings & Advice ({quality_issues.length})
          </h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
            Plain-English guidance
          </span>
        </div>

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
                    borderRadius: 'var(--radius-sm)',
                    padding: '14px 16px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px'
                  }}
                >
                  <div style={{ marginTop: '2px', flexShrink: 0 }}>
                    <AlertTriangle 
                      size={16} 
                      color={isHigh ? 'var(--accent-rose)' : isMed ? 'var(--accent-amber)' : 'var(--accent-emerald)'} 
                      aria-hidden="true" 
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span className={`badge ${badgeClass}`} style={{ fontSize: '0.65rem' }}>
                        {issue.severity.toUpperCase()}
                      </span>
                      <strong style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}>{issue.type}</strong>
                    </div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '6px', lineHeight: '1.45' }}>
                      {issue.description}
                    </p>
                    <div style={{ fontSize: '0.78rem', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <ArrowRight size={12} aria-hidden="true" />
                      <span><strong>What to do:</strong> {issue.recommendation}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '16px', background: 'var(--accent-emerald-subtle)', border: '1px solid var(--accent-emerald-border)', borderRadius: 'var(--radius-sm)', color: 'var(--accent-emerald)', fontSize: '0.85rem' }}>
            <CheckCircle size={18} aria-hidden="true" />
            <span>Zero critical data hygiene issues detected. The dataset is structurally clean and ready for analysis.</span>
          </div>
        )}
      </div>

      {/* 3. Interactive Data Cleaning Console */}
      <form onSubmit={handleExecuteClean} className="analytics-card" style={{ padding: '22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-xs)', background: 'var(--accent-emerald-subtle)', border: '1px solid var(--accent-emerald-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Wand2 size={16} color="var(--accent-emerald)" aria-hidden="true" />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>One-Click Cleaning Console</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Perform safe in-memory sanitization. Your original uploaded file remains completely untouched.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '12px',
          background: 'var(--bg-main)',
          padding: '16px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-subtle)',
          marginBottom: '14px'
        }}>
          {/* Cleaning Action Selection */}
          <div>
            <label htmlFor="select-clean-action" style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Select Cleaning Action
            </label>
            <select
              id="select-clean-action"
              className="form-select"
              value={cleaningAction}
              onChange={(e) => setCleaningAction(e.target.value)}
            >
              <option value="drop_duplicates">Remove Duplicate Records (Prevent Double-Counting)</option>
              <option value="drop_missing">Remove Incomplete Records (Rows with Blanks)</option>
              <option value="impute_mean">Fill Missing with Column Average (Mean)</option>
              <option value="impute_median">Fill Missing with Column Median</option>
              <option value="impute_mode">Fill Missing with Most Frequent Value (Mode)</option>
              <option value="remove_outliers">Filter Out Extreme Outliers (Tukey 1.5x IQR)</option>
              <option value="drop_column">Drop Unnecessary Column</option>
            </select>
          </div>

          {/* Target Column */}
          {cleaningAction !== 'drop_duplicates' && (
            <div>
              <label htmlFor="select-clean-column" style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Target Variable
              </label>
              <select
                id="select-clean-column"
                className="form-select"
                value={effectiveColumn}
                onChange={(e) => setTargetColumn(e.target.value)}
              >
                {cleaningAction === 'impute_mean' || cleaningAction === 'impute_median' || cleaningAction === 'remove_outliers'
                  ? cleanNumerics.map((col) => <option key={col} value={col}>{col} (numeric)</option>)
                  : columns.map((col) => <option key={col.name} value={col.name}>{col.name}</option>)
                }
              </select>
            </div>
          )}

          {/* Execute Button */}
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button
              id="btn-execute-clean"
              type="submit"
              className="btn btn-emerald"
              disabled={isProcessing}
              style={{ width: '100%' }}
              aria-label="Apply cleaning operation to dataset"
            >
              {isProcessing ? <span className="spinner" style={{ width: '14px', height: '14px' }} aria-hidden="true" /> : <Wand2 size={14} aria-hidden="true" />}
              <span>{isProcessing ? 'Processing...' : 'Apply Operation'}</span>
            </button>
          </div>
        </div>

        {/* Clean Feedback Banner */}
        {cleanFeedback && (
          <div 
            role="alert"
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-xs)',
              fontSize: '0.82rem',
              background: cleanFeedback.type === 'success' ? 'var(--accent-emerald-subtle)' : 'var(--accent-rose-subtle)',
              border: `1px solid ${cleanFeedback.type === 'success' ? 'var(--accent-emerald-border)' : 'var(--accent-rose-border)'}`,
              color: cleanFeedback.type === 'success' ? 'var(--accent-emerald)' : '#FDA4AF',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            {cleanFeedback.type === 'success' ? <CheckCircle size={15} aria-hidden="true" /> : <AlertTriangle size={15} aria-hidden="true" />}
            <span>{cleanFeedback.message}</span>
          </div>
        )}
      </form>
    </div>
  );
}
