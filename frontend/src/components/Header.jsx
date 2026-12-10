import React from 'react';
import { BarChart2, FileSpreadsheet, Download, RefreshCw, Terminal, Upload, Activity, Sparkles, CheckCircle2 } from 'lucide-react';

export default function Header({ 
  currentFilename, 
  onReset, 
  onExportReport,
  hasDataset,
  isLoading,
}) {
  return (
    <header style={{
      borderBottom: '1px solid var(--border-subtle)',
      background: 'rgba(11, 17, 30, 0.92)',
      backdropFilter: 'blur(12px)',
      position: 'sticky',
      top: 0,
      zIndex: 40,
    }}>
      <div style={{
        maxWidth: '1360px',
        margin: '0 auto',
        padding: '12px 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '14px',
      }}>
        {/* Brand */}
        <button 
          type="button"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            background: 'none',
            border: 'none',
            padding: '4px',
            cursor: 'pointer',
            textAlign: 'left',
            borderRadius: 'var(--radius-sm)',
          }} 
          onClick={onReset}
          aria-label="DataFlow home - Upload new dataset"
        >
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <BarChart2 size={19} color="var(--accent-primary)" aria-hidden="true" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span 
                translate="no" 
                style={{ fontSize: '1.05rem', fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--text-main)' }}
              >
                DataFlow
              </span>
              <span className="badge badge-emerald" style={{ fontSize: '0.65rem' }}>
                v2.0
              </span>
            </div>
            <p 
              translate="no" 
              style={{ fontSize: '0.72rem', color: 'var(--text-muted)', letterSpacing: '0.01em' }}
            >
              Pandas · NumPy · Matplotlib
            </p>
          </div>
        </button>

        {/* Workflow breadcrumb navigation */}
        <nav 
          aria-label="Analysis pipeline steps"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            padding: '4px 8px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.76rem',
            fontFamily: 'var(--font-mono)'
          }}
        >
          {/* Step 1: Upload */}
          <span 
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 8px',
              borderRadius: 'var(--radius-xs)',
              fontWeight: 600,
              background: !hasDataset && !isLoading 
                ? 'var(--accent-primary-subtle)' 
                : hasDataset 
                ? 'var(--accent-emerald-subtle)' 
                : 'transparent',
              border: !hasDataset && !isLoading 
                ? '1px solid var(--accent-primary-border)' 
                : hasDataset 
                ? '1px solid var(--accent-emerald-border)' 
                : '1px solid transparent',
              color: !hasDataset && !isLoading 
                ? 'var(--accent-primary)' 
                : hasDataset 
                ? 'var(--accent-emerald)' 
                : 'var(--text-dim)',
            }}
          >
            {hasDataset ? <CheckCircle2 size={13} aria-hidden="true" /> : <Upload size={13} aria-hidden="true" />}
            <span>1. Upload</span>
          </span>

          <span style={{ color: 'var(--border-subtle)', fontSize: '0.7rem' }} aria-hidden="true">/</span>

          {/* Step 2: Analyze */}
          <span 
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 8px',
              borderRadius: 'var(--radius-xs)',
              fontWeight: 600,
              background: isLoading 
                ? 'var(--accent-amber-subtle)' 
                : hasDataset 
                ? 'var(--accent-emerald-subtle)' 
                : 'transparent',
              border: isLoading 
                ? '1px solid var(--accent-amber-border)' 
                : hasDataset 
                ? '1px solid var(--accent-emerald-border)' 
                : '1px solid transparent',
              color: isLoading 
                ? 'var(--accent-amber)' 
                : hasDataset 
                ? 'var(--accent-emerald)' 
                : 'var(--text-dim)',
            }}
          >
            {isLoading ? (
              <span className="spinner" style={{ width: '12px', height: '12px' }} aria-hidden="true" />
            ) : hasDataset ? (
              <CheckCircle2 size={13} aria-hidden="true" />
            ) : (
              <Activity size={13} aria-hidden="true" />
            )}
            <span>{isLoading ? '2. Analyzing...' : '2. Analyze'}</span>
          </span>

          <span style={{ color: 'var(--border-subtle)', fontSize: '0.7rem' }} aria-hidden="true">/</span>

          {/* Step 3: Insights */}
          <span 
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 8px',
              borderRadius: 'var(--radius-xs)',
              fontWeight: hasDataset ? 600 : 400,
              color: hasDataset ? 'var(--text-main)' : 'var(--text-dim)',
              background: hasDataset ? 'var(--bg-surface)' : 'transparent',
              border: hasDataset ? '1px solid var(--border-subtle)' : '1px solid transparent'
            }}
          >
            <Sparkles size={13} aria-hidden="true" />
            <span>3. Insights</span>
          </span>

          <span style={{ color: 'var(--border-subtle)', fontSize: '0.7rem' }} aria-hidden="true">/</span>

          {/* Step 4: Export */}
          {hasDataset ? (
            <button
              type="button"
              onClick={onExportReport}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 8px',
                borderRadius: 'var(--radius-xs)',
                fontWeight: 600,
                cursor: 'pointer',
                color: 'var(--accent-emerald)',
                background: 'var(--accent-emerald-subtle)',
                border: '1px solid var(--accent-emerald-border)',
                fontFamily: 'inherit',
                fontSize: 'inherit'
              }}
              aria-label="Open export report dialog"
            >
              <Download size={13} aria-hidden="true" />
              <span>4. Export</span>
            </button>
          ) : (
            <span 
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 8px',
                borderRadius: 'var(--radius-xs)',
                color: 'var(--text-dim)',
              }}
            >
              <Download size={13} aria-hidden="true" />
              <span>4. Export</span>
            </span>
          )}
        </nav>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {isLoading ? (
            <div 
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                background: 'var(--accent-amber-subtle)',
                border: '1px solid var(--accent-amber-border)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--accent-amber)',
                fontSize: '0.8rem',
                fontWeight: 600
              }}
            >
              <span className="spinner" style={{ width: '13px', height: '13px' }} aria-hidden="true" />
              <span>Evaluating dataset...</span>
            </div>
          ) : hasDataset ? (
            <>
              <div 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 12px',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.8rem',
                  color: 'var(--text-muted)',
                  maxWidth: '220px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
                title={currentFilename}
              >
                <FileSpreadsheet size={15} color="var(--accent-emerald)" aria-hidden="true" />
                <span style={{ color: 'var(--text-main)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {currentFilename}
                </span>
              </div>

              <button
                id="btn-header-export-report"
                className="btn btn-emerald"
                onClick={onExportReport}
                aria-label="Export complete analysis report"
              >
                <Download size={14} aria-hidden="true" />
                <span>Export Report</span>
              </button>

              <button 
                id="btn-header-reset"
                className="btn btn-secondary" 
                onClick={onReset}
                aria-label="Upload a different dataset"
              >
                <RefreshCw size={13} aria-hidden="true" />
                <span>Switch File</span>
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <Terminal size={14} color="var(--accent-primary)" aria-hidden="true" />
              <span translate="no">CSV & Excel Analysis Engine</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
