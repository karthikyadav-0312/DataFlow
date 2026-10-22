import React from 'react';
import { BarChart2, FileSpreadsheet, Download, RefreshCw, Terminal, Upload, Activity, Sparkles, CheckCircle2 } from 'lucide-react';

export default function Header({ 
  currentFilename, 
  onReset, 
  onDownloadDataset, 
  onExportReport,
  hasDataset,
  isLoading,
}) {
  return (
    <header style={{
      borderBottom: '1px solid var(--border-subtle)',
      background: 'rgba(11, 18, 32, 0.88)',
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
        <div 
          style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} 
          onClick={onReset}
          title="Return to Dataset Upload"
        >
          <div style={{
            width: '34px',
            height: '34px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <BarChart2 size={18} color="var(--accent-blue)" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.05rem', fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--text-main)' }}>
                DataFlow
              </span>
              <span className="badge badge-emerald" style={{ fontSize: '0.65rem' }}>
                v2.0 · Python
              </span>
            </div>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', letterSpacing: '0.01em' }}>
              Pandas · NumPy · Matplotlib Engine
            </p>
          </div>
        </div>

        {/* Workflow breadcrumb with dynamic color highlighting */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-subtle)',
          padding: '4px 10px',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.74rem',
          fontFamily: 'var(--font-mono)'
        }} className="desktop-workflow">
          {/* Step 1: Upload (Highlighted initially and on upload screen) */}
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '3px 8px',
            borderRadius: '4px',
            fontWeight: 600,
            background: !hasDataset && !isLoading 
              ? 'rgba(56, 189, 248, 0.16)' 
              : hasDataset 
              ? 'rgba(45, 212, 167, 0.12)' 
              : 'transparent',
            border: !hasDataset && !isLoading 
              ? '1px solid rgba(56, 189, 248, 0.5)' 
              : hasDataset 
              ? '1px solid rgba(45, 212, 167, 0.3)' 
              : '1px solid transparent',
            color: !hasDataset && !isLoading 
              ? '#38BDF8' 
              : hasDataset 
              ? '#2DD4A7' 
              : 'var(--text-dim)',
            transition: 'all 0.25s ease'
          }}
          className={!hasDataset && !isLoading ? 'pulse-glow-upload' : ''}
          >
            {hasDataset ? <CheckCircle2 size={13} color="#2DD4A7" /> : <Upload size={13} />}
            <span>1. Upload</span>
          </span>

          <span style={{ color: 'var(--border-subtle)', fontSize: '0.7rem' }}>/</span>

          {/* Step 2: Analyze (Colour changes dramatically when analyzing) */}
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '3px 8px',
            borderRadius: '4px',
            fontWeight: 600,
            background: isLoading 
              ? 'rgba(245, 158, 11, 0.22)' 
              : hasDataset 
              ? 'rgba(45, 212, 167, 0.12)' 
              : 'transparent',
            border: isLoading 
              ? '1px solid #F59E0B' 
              : hasDataset 
              ? '1px solid rgba(45, 212, 167, 0.3)' 
              : '1px solid transparent',
            color: isLoading 
              ? '#FBBF24' 
              : hasDataset 
              ? '#2DD4A7' 
              : 'var(--text-dim)',
            transition: 'all 0.25s ease'
          }}
          className={isLoading ? 'pulse-glow-analyze' : ''}
          >
            {isLoading ? (
              <Activity size={13} className="spin-slow" color="#F59E0B" />
            ) : hasDataset ? (
              <CheckCircle2 size={13} color="#2DD4A7" />
            ) : (
              <Activity size={13} />
            )}
            <span>{isLoading ? '2. Analyzing...' : '2. Analyze'}</span>
          </span>

          <span style={{ color: 'var(--border-subtle)', fontSize: '0.7rem' }}>/</span>

          {/* Step 3: Insights */}
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '3px 8px',
            borderRadius: '4px',
            fontWeight: hasDataset ? 600 : 400,
            color: hasDataset ? '#A78BFA' : 'var(--text-dim)',
            background: hasDataset ? 'rgba(167, 139, 250, 0.12)' : 'transparent',
            border: hasDataset ? '1px solid rgba(167, 139, 250, 0.3)' : '1px solid transparent'
          }}>
            <Sparkles size={13} />
            <span>3. Insights</span>
          </span>

          <span style={{ color: 'var(--border-subtle)', fontSize: '0.7rem' }}>/</span>

          {/* Step 4: Export (Clickable and highlighted when analysis is ready) */}
          <span 
            onClick={hasDataset ? onExportReport : undefined}
            title={hasDataset ? 'Click to Export Given Analysis' : 'Analysis not ready yet'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '3px 8px',
              borderRadius: '4px',
              fontWeight: 600,
              cursor: hasDataset ? 'pointer' : 'default',
              color: hasDataset ? '#2DD4A7' : 'var(--text-dim)',
              background: hasDataset ? 'rgba(45, 212, 167, 0.18)' : 'transparent',
              border: hasDataset ? '1px solid rgba(45, 212, 167, 0.5)' : '1px solid transparent',
              boxShadow: hasDataset ? '0 0 10px rgba(45, 212, 167, 0.25)' : 'none',
              transition: 'all 0.2s ease'
            }}
          >
            <Download size={13} />
            <span>4. Export</span>
          </span>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {isLoading ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              background: 'rgba(245, 158, 11, 0.15)',
              border: '1px solid rgba(245, 158, 11, 0.5)',
              borderRadius: 'var(--radius-sm)',
              color: '#FBBF24',
              fontSize: '0.78rem',
              fontWeight: 600
            }} className="pulse-glow-analyze">
              <Activity size={14} className="spin-slow" color="#F59E0B" />
              <span>Analyzing Dataset...</span>
            </div>
          ) : hasDataset ? (
            <>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '5px 10px',
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.78rem',
                color: 'var(--text-muted)',
                maxWidth: '220px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                <FileSpreadsheet size={14} color="var(--accent-emerald)" />
                <span style={{ color: 'var(--text-main)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {currentFilename}
                </span>
              </div>

              <button
                id="btn-header-export-report"
                className="btn btn-primary"
                onClick={onExportReport}
                title="Export given analysis in HTML, PDF, Markdown, or JSON formats"
                style={{
                  background: 'linear-gradient(135deg, #10B981, #0EA5E9)',
                  border: 'none',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  padding: '7px 14px',
                  boxShadow: '0 0 14px rgba(16, 185, 129, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Download size={14} />
                <span>Export Analysis</span>
              </button>

              <button 
                id="btn-header-reset"
                className="btn btn-secondary" 
                onClick={onReset}
                title="Upload or analyze another dataset"
              >
                <RefreshCw size={13} />
                <span>New Dataset</span>
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <Terminal size={14} color="var(--accent-blue)" />
              <span>Ready for CSV & Excel files</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
