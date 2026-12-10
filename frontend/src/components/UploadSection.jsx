import React, { useState, useRef, useEffect } from 'react';
import { Upload, ArrowRight, AlertTriangle, Database, CheckCircle2 } from 'lucide-react';

export default function UploadSection({ onFileUpload, onLoadSample, isLoading, error }) {
  const [isDragging, setIsDragging] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking'); // 'online' | 'offline' | 'checking'
  const fileInputRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    const checkBackend = async () => {
      try {
        const res = await fetch('/api/health');
        if (isMounted) {
          setBackendStatus(res.ok ? 'online' : 'offline');
        }
      } catch (err) {
        if (isMounted) {
          console.debug('Health check failed:', err);
          setBackendStatus('offline');
        }
      }
    };
    checkBackend();
    const interval = setInterval(checkBackend, 8000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileUpload(e.target.files[0]);
    }
  };

  const handleDropzoneKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!isLoading) {
        fileInputRef.current?.click();
      }
    }
  };

  return (
    <div className="animate-fade-in" style={{ padding: '8px 0 36px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* 1. Technical Hero Section */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '10px',
          padding: '6px 14px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-full)',
          marginBottom: '16px',
          fontSize: '0.76rem',
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-muted)'
        }}>
          <span translate="no" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
            Python Data Studio
          </span>
          <span style={{ color: 'var(--border-subtle)' }} aria-hidden="true">|</span>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            color: backendStatus === 'online' ? 'var(--accent-emerald)' : backendStatus === 'offline' ? 'var(--accent-rose)' : 'var(--text-dim)',
            fontWeight: 500
          }}>
            <span 
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                backgroundColor: backendStatus === 'online' ? 'var(--accent-emerald)' : backendStatus === 'offline' ? 'var(--accent-rose)' : 'var(--text-dim)',
              }} 
              aria-hidden="true" 
            />
            <span>{backendStatus === 'online' ? 'Engine Ready' : backendStatus === 'offline' ? 'Backend Offline (port 8000)' : 'Checking Service...'}</span>
          </span>
        </div>

        <h1 style={{
          fontSize: '2.5rem',
          fontWeight: 700,
          lineHeight: '1.2',
          marginBottom: '12px',
          color: 'var(--text-main)',
          letterSpacing: '-0.025em'
        }}>
          Automated Data Science & Statistical Exploration
        </h1>

        <p style={{
          fontSize: '1rem',
          color: 'var(--text-muted)',
          lineHeight: '1.6',
          maxWidth: '660px',
          margin: '0 auto'
        }}>
          Upload any structured spreadsheet to evaluate distributions, correlations, outliers, and publication-ready <span translate="no">Matplotlib</span> figures.
        </p>
      </div>

      {/* Backend Offline Warning Banner */}
      {backendStatus === 'offline' && !error && (
        <div 
          role="alert"
          style={{
            margin: '0 auto 24px',
            background: 'var(--accent-rose-subtle)',
            border: '1px solid var(--accent-rose-border)',
            borderRadius: 'var(--radius-sm)',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            color: '#FDA4AF',
            fontSize: '0.86rem'
          }}
        >
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
          <div>
            <strong style={{ color: '#ffffff' }}>Python FastAPI Backend is currently offline.</strong>
            <p style={{ marginTop: '4px', color: '#FDA4AF', lineHeight: '1.45' }}>
              Launch the API server by running <code style={{ background: 'rgba(0,0,0,0.3)', padding: '2px 6px', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}>npm run backend</code> or <code style={{ background: 'rgba(0,0,0,0.3)', padding: '2px 6px', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}>.\start.bat</code> in your terminal.
            </p>
          </div>
        </div>
      )}

      {/* Upload Error Banner */}
      {error && (
        <div 
          role="alert"
          style={{
            margin: '0 auto 24px',
            background: 'var(--accent-rose-subtle)',
            border: '1px solid var(--accent-rose-border)',
            borderRadius: 'var(--radius-sm)',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            color: '#FDA4AF',
            fontSize: '0.86rem'
          }}
        >
          <AlertTriangle size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* 2. Accessible Drag and Drop Zone */}
      <div 
        id="dropzone-dataset"
        role="button"
        tabIndex={0}
        aria-label="Upload dataset file. Drag and drop CSV or Excel files here, or press Enter to browse files."
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isLoading && fileInputRef.current?.click()}
        onKeyDown={handleDropzoneKeyDown}
        style={{
          background: isDragging ? 'var(--bg-elevated)' : 'var(--bg-card)',
          border: `2px dashed ${isDragging ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
          borderRadius: 'var(--radius-lg)',
          padding: '36px 24px',
          textAlign: 'center',
          cursor: isLoading ? 'wait' : 'pointer',
          transition: 'all var(--transition-fast)',
          boxShadow: isDragging ? '0 0 0 3px var(--accent-primary-subtle)' : 'var(--shadow-sm)',
          marginBottom: '36px',
          outline: 'none'
        }}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          accept=".csv, .xlsx, .xls"
          onChange={handleFileInputChange}
          disabled={isLoading}
          aria-label="File upload input"
        />

        {isLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '18px', padding: '16px 0' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '8px 18px',
              background: 'var(--bg-surface)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.8rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-emerald)', fontWeight: 600 }}>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Uploaded</span>
              </div>
              <span style={{ color: 'var(--border-subtle)' }}>→</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-primary)', fontWeight: 600 }}>
                <span className="spinner" style={{ width: '14px', height: '14px' }} aria-hidden="true" />
                <span>Computing Profiles...</span>
              </div>
            </div>

            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
                Evaluating Statistical Distributions
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Running Pandas summary routines, Pearson correlation matrix, and headless Matplotlib graphics.
              </p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: 'var(--radius-md)',
              background: isDragging ? 'var(--accent-primary-subtle)' : 'var(--bg-surface)',
              border: `1px solid ${isDragging ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all var(--transition-fast)'
            }}>
              <Upload 
                size={26} 
                color={isDragging ? 'var(--accent-primary)' : 'var(--text-muted)'} 
                aria-hidden="true"
              />
            </div>

            <div>
              <div style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '4px' }}>
                {isDragging ? 'Release to begin analysis' : 'Choose a file or drag and drop here'}
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Accepts <code style={{ color: 'var(--accent-primary)', fontFamily: 'var(--font-mono)' }}>.csv</code> and <code style={{ color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>.xlsx, .xls</code> files up to 50 MB
              </p>
            </div>

            <button 
              type="button" 
              className="btn btn-primary"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              aria-label="Browse files on your computer"
            >
              <Upload size={15} aria-hidden="true" />
              <span>Browse Files</span>
            </button>
          </div>
        )}
      </div>

      {/* 3. Curated Benchmark Datasets */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={16} color="var(--accent-primary)" aria-hidden="true" />
            <h2 style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-main)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Standard Benchmark Datasets
            </h2>
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
            One-click load
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
          {/* Sample 1: E-Commerce */}
          <div 
            id="sample-ecommerce"
            className="analytics-card analytics-card-interactive" 
            role="button"
            tabIndex={0}
            aria-label="Load Global E-Commerce Sales dataset (600 rows)"
            onClick={() => !isLoading && onLoadSample('ecommerce')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && !isLoading && onLoadSample('ecommerce')}
            style={{
              padding: '18px 20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '160px'
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span className="badge badge-primary">RETAIL & E-COMMERCE</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>600 observations</span>
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-main)' }}>
                Global E-Commerce Sales
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: '1.45' }}>
                Regional sales margins, order quantities, product categories, and promotional discounts.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--accent-primary)', fontWeight: 600, marginTop: '14px' }}>
              <span>Analyze Retail Data</span>
              <ArrowRight size={14} aria-hidden="true" />
            </div>
          </div>

          {/* Sample 2: SaaS Retention */}
          <div 
            id="sample-saas"
            className="analytics-card analytics-card-interactive" 
            role="button"
            tabIndex={0}
            aria-label="Load SaaS Customer Retention dataset (500 rows)"
            onClick={() => !isLoading && onLoadSample('saas')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && !isLoading && onLoadSample('saas')}
            style={{
              padding: '18px 20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '160px'
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span className="badge badge-emerald">SUBSCRIPTION TELEMETRY</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>500 observations</span>
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-main)' }}>
                SaaS Customer Retention
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: '1.45' }}>
                Monthly recurring revenue, platform usage hours, support tickets, and subscriber churn flags.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--accent-emerald)', fontWeight: 600, marginTop: '14px' }}>
              <span>Analyze Churn Factors</span>
              <ArrowRight size={14} aria-hidden="true" />
            </div>
          </div>

          {/* Sample 3: HR Workforce */}
          <div 
            id="sample-hr"
            className="analytics-card analytics-card-interactive" 
            role="button"
            tabIndex={0}
            aria-label="Load Employee Performance & HR Attrition dataset (450 rows)"
            onClick={() => !isLoading && onLoadSample('hr')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && !isLoading && onLoadSample('hr')}
            style={{
              padding: '18px 20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '160px'
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span className="badge badge-slate">WORKFORCE ANALYTICS</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>450 observations</span>
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-main)' }}>
                Employee Performance & HR
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: '1.45' }}>
                Compensation distributions, department allocations, tenure, and attrition determinants.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-main)', fontWeight: 600, marginTop: '14px' }}>
              <span>Analyze Workforce</span>
              <ArrowRight size={14} aria-hidden="true" />
            </div>
          </div>

          {/* Sample 4: Construction Projects */}
          <div 
            id="sample-construction"
            className="analytics-card analytics-card-interactive" 
            role="button"
            tabIndex={0}
            aria-label="Load Infrastructure & Construction Projects dataset (500 buildings)"
            onClick={() => !isLoading && onLoadSample('construction')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && !isLoading && onLoadSample('construction')}
            style={{
              padding: '18px 20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '160px',
              borderLeft: '3px solid var(--accent-primary)'
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span className="badge badge-primary">INFRASTRUCTURE & BUILDING</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>500 buildings</span>
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-main)' }}>
                Construction & Project Analytics
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: '1.45' }}>
                Built-up floor area, actual construction costs, floor count, delays, and material usage.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--accent-primary)', fontWeight: 600, marginTop: '14px' }}>
              <span>Analyze Construction Data</span>
              <ArrowRight size={14} aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
