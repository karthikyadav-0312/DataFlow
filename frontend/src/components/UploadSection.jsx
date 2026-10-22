import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileSpreadsheet, ArrowRight, AlertTriangle, Layers, TrendingUp, Users, Database, CheckCircle2, Activity, Sparkles } from 'lucide-react';

export default function UploadSection({ onFileUpload, onLoadSample, isLoading, error }) {
  const [isDragging, setIsDragging] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking'); // 'online' | 'offline' | 'checking'
  const fileInputRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    const checkBackend = async () => {
      try {
        const res = await fetch('/api/health');
        if (res.ok) {
          if (isMounted) setBackendStatus('online');
        } else {
          if (isMounted) setBackendStatus('offline');
        }
      } catch (_) {
        if (isMounted) setBackendStatus('offline');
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

  return (
    <div className="animate-fade-in" style={{ padding: '12px 0 36px', maxWidth: '1020px', margin: '0 auto' }}>
      {/* 1. Hero Section - Compact & Technical */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '12px',
          padding: '5px 14px',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-xs)',
          marginBottom: '14px',
          fontSize: '0.74rem',
          fontFamily: 'var(--font-mono)',
          fontWeight: 600,
          color: 'var(--accent-emerald)',
          letterSpacing: '0.06em'
        }}>
          <span>PYTHON · PANDAS · NUMPY · MATPLOTLIB</span>
          <span style={{ color: 'var(--border-subtle)' }}>|</span>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            color: backendStatus === 'online' ? '#34D399' : backendStatus === 'offline' ? '#F87171' : '#94A3B8'
          }}>
            <span style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              backgroundColor: backendStatus === 'online' ? '#10B981' : backendStatus === 'offline' ? '#EF4444' : '#64748B',
              boxShadow: backendStatus === 'online' ? '0 0 8px rgba(16, 185, 129, 0.6)' : 'none'
            }} />
            {backendStatus === 'online' ? 'Engine Online' : backendStatus === 'offline' ? 'Engine Offline (port 8000)' : 'Checking Backend...'}
          </span>
        </div>

        <h1 style={{
          fontSize: '2.35rem',
          fontWeight: 700,
          lineHeight: '1.25',
          marginBottom: '10px',
          color: 'var(--text-main)',
          letterSpacing: '-0.02em'
        }}>
          Turn Raw Data Into Clear Insights.
        </h1>

        <p style={{
          fontSize: '0.96rem',
          color: 'var(--text-muted)',
          lineHeight: '1.55',
          maxWidth: '680px',
          margin: '0 auto'
        }}>
          Upload your dataset. Discover patterns, understand your data, and generate meaningful visualizations powered by Python.
        </p>
      </div>

      {/* Backend Offline Banner if offline and no active error */}
      {backendStatus === 'offline' && !error && (
        <div style={{
          margin: '0 auto 20px',
          background: 'rgba(239, 68, 68, 0.08)',
          border: '1px solid rgba(239, 68, 68, 0.25)',
          borderRadius: 'var(--radius-sm)',
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color: '#F87171',
          fontSize: '0.85rem'
        }}>
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <div>
            <strong>Python FastAPI Backend is currently offline.</strong> Start it by running <code style={{ background: 'rgba(0,0,0,0.3)', padding: '2px 6px', borderRadius: '4px' }}>start.bat</code> or <code style={{ background: 'rgba(0,0,0,0.3)', padding: '2px 6px', borderRadius: '4px' }}>npm run backend</code> in the terminal.
          </div>
        </div>
      )}

      {/* Error Alert if any */}
      {error && (
        <div style={{
          margin: '0 auto 20px',
          background: 'rgba(244, 63, 94, 0.08)',
          border: '1px solid rgba(244, 63, 94, 0.3)',
          borderRadius: 'var(--radius-sm)',
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color: '#FB7185',
          fontSize: '0.85rem'
        }}>
          <AlertTriangle size={17} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {/* 2. Dataset Upload Panel - Clean, Elevated & Polished */}
      <div 
        id="dropzone-dataset"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isLoading && fileInputRef.current?.click()}
        style={{
          background: isDragging ? 'var(--bg-elevated)' : 'var(--bg-card)',
          border: `1px solid ${isDragging ? 'var(--accent-blue)' : 'var(--border-subtle)'}`,
          borderRadius: 'var(--radius-md)',
          padding: '28px 20px',
          textAlign: 'center',
          cursor: isLoading ? 'wait' : 'pointer',
          transition: 'all var(--transition-fast)',
          boxShadow: isDragging ? '0 0 0 2px var(--accent-blue-glow)' : 'var(--shadow-md)',
          marginBottom: '28px'
        }}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          accept=".csv, .xlsx, .xls"
          onChange={handleFileInputChange}
          disabled={isLoading}
        />

        {isLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '18px', padding: '16px 0' }}>
            {/* Visual Multi-Stage Pipeline */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '8px 16px',
              background: 'var(--bg-surface)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.78rem'
            }}>
              {/* Step 1: Upload Complete */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#2DD4A7', fontWeight: 600 }}>
                <CheckCircle2 size={16} color="#2DD4A7" />
                <span>Upload Complete</span>
              </div>

              <span style={{ color: 'var(--border-subtle)' }}>&bull;&bull;&bull;</span>

              {/* Step 2: Analyze ACTIVE WITH DYNAMIC COLOR CHANGE */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 12px',
                borderRadius: 'var(--radius-xs)',
                background: 'rgba(245, 158, 11, 0.18)',
                border: '1px solid #F59E0B',
                color: '#FBBF24',
                fontWeight: 700
              }}
              className="pulse-glow-analyze"
              >
                <Activity size={16} className="spin-slow" color="#F59E0B" />
                <span>Analyzing Dataset...</span>
              </div>

              <span style={{ color: 'var(--border-subtle)' }}>&bull;&bull;&bull;</span>

              {/* Step 3: Synthesis Pending */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-dim)' }}>
                <Sparkles size={14} />
                <span>Synthesis</span>
              </div>
            </div>

            {/* Dynamic Loading Message */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '5px' }}>
                Executing Python Statistical Pipeline...
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', maxWidth: '580px', margin: '0 auto', lineHeight: 1.5 }}>
                Computing descriptive statistics &bull; Calculating Pearson correlation matrix &bull; Generating Matplotlib visualizations
              </p>
            </div>

            {/* Glowing Pipeline Bar */}
            <div style={{
              width: '100%',
              maxWidth: '380px',
              height: '4px',
              background: 'var(--bg-surface)',
              borderRadius: '2px',
              overflow: 'hidden',
              position: 'relative'
            }}>
              <div style={{
                width: '65%',
                height: '100%',
                background: 'linear-gradient(90deg, #2DD4A7, #F59E0B, #38BDF8)',
                borderRadius: '2px',
                boxShadow: '0 0 10px rgba(245, 158, 11, 0.6)'
              }} className="pulse-glow-analyze" />
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px', padding: '6px 0' }}>
            {/* Highlighted Upload Symbol Container */}
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: 'var(--radius-sm)',
              background: isDragging 
                ? 'rgba(45, 212, 167, 0.22)' 
                : 'rgba(56, 189, 248, 0.14)',
              border: `1.5px solid ${isDragging ? '#2DD4A7' : 'rgba(56, 189, 248, 0.55)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: isDragging 
                ? '0 0 28px rgba(45, 212, 167, 0.55)' 
                : '0 0 18px rgba(56, 189, 248, 0.35)',
              transition: 'all 0.25s ease'
            }}
            className={!isDragging ? "pulse-glow-upload" : ""}
            >
              <Upload 
                size={24} 
                color={isDragging ? '#2DD4A7' : '#38BDF8'} 
                style={{
                  filter: isDragging ? 'drop-shadow(0 0 6px #2DD4A7)' : 'drop-shadow(0 0 4px #38BDF8)',
                  transition: 'all 0.25s ease'
                }}
              />
            </div>

            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <span className="badge badge-cyan" style={{ fontSize: '0.68rem', letterSpacing: '0.04em' }}>
                  STEP 1: UPLOAD DATASET
                </span>
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                {isDragging ? 'Drop file to start analysis' : 'Drag and drop your dataset here'}
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Supports <strong style={{ color: '#38BDF8' }}>.csv</strong> and <strong style={{ color: '#2DD4A7' }}>.xlsx, .xls</strong> files up to <span style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>50 MB</span>
              </p>
            </div>

            <div style={{ marginTop: '2px' }}>
              <button 
                type="button" 
                className="btn btn-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                style={{
                  padding: '8px 22px',
                  fontSize: '0.84rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'linear-gradient(135deg, #3776AB, #0284C7)',
                  border: 'none',
                  boxShadow: '0 0 14px rgba(55, 118, 171, 0.4)'
                }}
              >
                <Upload size={14} />
                <span>Browse Files to Upload</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Sample Datasets Section - Restrained & Technical */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={15} color="var(--text-muted)" />
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Or explore with standard datasets
            </span>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
            One-click analysis
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
          {/* Sample 1: E-Commerce */}
          <div 
            id="sample-ecommerce"
            className="analytics-card" 
            onClick={() => !isLoading && onLoadSample('ecommerce')}
            style={{
              padding: '16px 18px',
              cursor: isLoading ? 'wait' : 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span className="badge badge-blue">RETAIL & E-COMMERCE</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>600 rows</span>
              </div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '5px', color: 'var(--text-main)' }}>
                Global E-Commerce Sales
              </h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.45', marginBottom: '12px' }}>
                Orders across consumer segments, product categories, quantities, discount rates, and regional profit margins.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--accent-blue)', fontWeight: 600 }}>
              <span>Analyze Sales</span>
              <ArrowRight size={13} />
            </div>
          </div>

          {/* Sample 2: SaaS Retention */}
          <div 
            id="sample-saas"
            className="analytics-card" 
            onClick={() => !isLoading && onLoadSample('saas')}
            style={{
              padding: '16px 18px',
              cursor: isLoading ? 'wait' : 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span className="badge badge-emerald">SUBSCRIPTION TELEMETRY</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>500 rows</span>
              </div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '5px', color: 'var(--text-main)' }}>
                SaaS Customer Retention
              </h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.45', marginBottom: '12px' }}>
                Subscription tiers, recurring spend, platform logins, storage allocation, ticket count, and churn status.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--accent-emerald)', fontWeight: 600 }}>
              <span>Analyze Churn</span>
              <ArrowRight size={13} />
            </div>
          </div>

          {/* Sample 3: HR Workforce */}
          <div 
            id="sample-hr"
            className="analytics-card" 
            onClick={() => !isLoading && onLoadSample('hr')}
            style={{
              padding: '16px 18px',
              cursor: isLoading ? 'wait' : 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span className="badge badge-slate">WORKFORCE ANALYTICS</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>450 rows</span>
              </div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '5px', color: 'var(--text-main)' }}>
                Employee Performance & HR
              </h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.45', marginBottom: '12px' }}>
                Department allocations, salary distributions, performance ratings, satisfaction indexes, and attrition.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--text-main)', fontWeight: 600 }}>
              <span>Analyze Workforce</span>
              <ArrowRight size={13} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
