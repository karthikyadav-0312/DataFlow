import React from 'react';
import { Layers, Columns, AlertCircle, Copy, HardDrive, CheckCircle2 } from 'lucide-react';

export default function OverviewCards({ summary }) {
  if (!summary || !summary.overview) return null;
  const { overview, numerical_columns, categorical_columns, datetime_columns } = summary;

  const qScore = overview.quality_score;
  const scoreColor = qScore >= 80 ? 'var(--accent-emerald)' : qScore >= 60 ? 'var(--accent-amber)' : 'var(--accent-rose)';
  const scoreBadge = qScore >= 80 ? 'badge-emerald' : qScore >= 60 ? 'badge-amber' : 'badge-rose';

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '20px' }}>
      {/* 1. Rows */}
      <div className="analytics-card" style={{ padding: '16px 18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Observations
          </span>
          <div style={{ width: '28px', height: '28px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Layers size={14} color="var(--accent-blue)" />
          </div>
        </div>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)', fontFamily: 'var(--font-mono)' }}>
          {overview.total_rows.toLocaleString()}
        </div>
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
          {overview.total_cells.toLocaleString()} data points
        </div>
      </div>

      {/* 2. Columns */}
      <div className="analytics-card" style={{ padding: '16px 18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Features
          </span>
          <div style={{ width: '28px', height: '28px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Columns size={14} color="var(--accent-blue)" />
          </div>
        </div>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)', fontFamily: 'var(--font-mono)' }}>
          {overview.total_columns}
        </div>
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px', display: 'flex', gap: '6px' }}>
          <span>{numerical_columns.length} num</span> · 
          <span>{categorical_columns.length} cat</span> · 
          <span>{datetime_columns.length} dt</span>
        </div>
      </div>

      {/* 3. Missing Data */}
      <div className="analytics-card" style={{ padding: '16px 18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Missing Values
          </span>
          <div style={{ width: '28px', height: '28px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AlertCircle size={14} color={overview.total_missing > 0 ? 'var(--accent-amber)' : 'var(--accent-emerald)'} />
          </div>
        </div>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: overview.total_missing > 0 ? 'var(--accent-amber)' : 'var(--text-main)', fontFamily: 'var(--font-mono)' }}>
          {overview.total_missing.toLocaleString()}
        </div>
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
          {overview.missing_pct}% of cells
        </div>
      </div>

      {/* 4. Duplicates */}
      <div className="analytics-card" style={{ padding: '16px 18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Duplicate Rows
          </span>
          <div style={{ width: '28px', height: '28px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Copy size={14} color={overview.duplicate_rows > 0 ? 'var(--accent-rose)' : 'var(--accent-emerald)'} />
          </div>
        </div>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: overview.duplicate_rows > 0 ? 'var(--accent-rose)' : 'var(--text-main)', fontFamily: 'var(--font-mono)' }}>
          {overview.duplicate_rows.toLocaleString()}
        </div>
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
          {overview.duplicate_pct}% redundancy
        </div>
      </div>

      {/* 5. Memory */}
      <div className="analytics-card" style={{ padding: '16px 18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Memory Size
          </span>
          <div style={{ width: '28px', height: '28px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <HardDrive size={14} color="var(--accent-blue)" />
          </div>
        </div>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)', fontFamily: 'var(--font-mono)' }}>
          {overview.memory_usage}
        </div>
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
          Pandas DataFrame
        </div>
      </div>

      {/* 6. Health & Quality Index */}
      <div className="analytics-card" style={{ padding: '16px 18px', borderLeft: `3px solid ${scoreColor}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Quality Index
          </span>
          <span className={`badge ${scoreBadge}`} style={{ fontSize: '0.65rem' }}>
            {qScore >= 80 ? 'Healthy' : qScore >= 60 ? 'Fair' : 'Attention'}
          </span>
        </div>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: scoreColor, fontFamily: 'var(--font-mono)' }}>
          {qScore}<span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>/100</span>
        </div>
        <div style={{ height: '3px', width: '100%', background: 'var(--border-subtle)', borderRadius: '2px', marginTop: '6px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${qScore}%`, background: scoreColor, transition: 'width 0.4s ease' }}></div>
        </div>
      </div>
    </div>
  );
}
