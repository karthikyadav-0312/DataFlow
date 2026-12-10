import React from 'react';
import { Layers, AlertCircle, Copy, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function OverviewCards({ summary }) {
  if (!summary || !summary.overview) return null;
  const { overview } = summary;

  const totalRecords = overview.total_records ?? overview.total_rows ?? 0;
  const missingValues = overview.missing_values ?? overview.total_missing ?? 0;
  const duplicateRecords = overview.duplicate_records ?? overview.duplicate_rows ?? 0;
  const completeRecords = overview.complete_records ?? (totalRecords - Math.min(totalRecords, missingValues));
  const completePct = overview.complete_records_pct ?? (totalRecords > 0 ? Math.round((completeRecords / totalRecords) * 100) : 100);

  const isAllClean = missingValues === 0 && duplicateRecords === 0;
  const healthLabel = isAllClean ? 'Excellent · 100% Clean' : missingValues > 0 ? 'Contains Missing Data' : 'Contains Duplicates';
  const healthBadge = isAllClean ? 'badge-emerald' : 'badge-amber';
  const healthColor = isAllClean ? 'var(--accent-emerald)' : 'var(--accent-amber)';

  return (
    <div style={{ marginBottom: '22px' }}>
      {/* 4 Core Beginner-Friendly Quality & Size Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
        
        {/* 1. Total Records */}
        <div className="analytics-card" style={{ padding: '18px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Total Records
            </span>
            <div style={{ width: '28px', height: '28px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Layers size={14} color="var(--accent-primary)" aria-hidden="true" />
            </div>
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--text-main)', fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
            {totalRecords.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.35' }}>
            Individual project observations or rows in this dataset.
          </div>
        </div>

        {/* 2. Missing Values */}
        <div className="analytics-card" style={{ padding: '18px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Missing Values
            </span>
            <div style={{ width: '28px', height: '28px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AlertCircle size={14} color={missingValues > 0 ? 'var(--accent-amber)' : 'var(--accent-emerald)'} aria-hidden="true" />
            </div>
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 700, color: missingValues > 0 ? 'var(--accent-amber)' : 'var(--accent-emerald)', fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
            {missingValues.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.35' }}>
            {missingValues === 0 ? 'Zero blank cells. Every field has recorded information.' : 'Empty cells that have no data recorded.'}
          </div>
        </div>

        {/* 3. Duplicate Records */}
        <div className="analytics-card" style={{ padding: '18px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Duplicate Records
            </span>
            <div style={{ width: '28px', height: '28px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Copy size={14} color={duplicateRecords > 0 ? 'var(--accent-rose)' : 'var(--accent-emerald)'} aria-hidden="true" />
            </div>
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 700, color: duplicateRecords > 0 ? 'var(--accent-rose)' : 'var(--accent-emerald)', fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
            {duplicateRecords.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.35' }}>
            {duplicateRecords === 0 ? 'No identical rows. Zero risk of double-counting.' : 'Repeated rows that should be deduplicated.'}
          </div>
        </div>

        {/* 4. Complete Records */}
        <div className="analytics-card" style={{ padding: '18px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Complete Records
            </span>
            <div style={{ width: '28px', height: '28px', borderRadius: 'var(--radius-xs)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={14} color="var(--accent-emerald)" aria-hidden="true" />
            </div>
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
            {completeRecords.toLocaleString()}{' '}
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>({completePct}%)</span>
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.35' }}>
            Rows with 100% of variables fully recorded and usable.
          </div>
        </div>

        {/* 5. Overall Dataset Health */}
        <div className="analytics-card" style={{ padding: '18px 20px', borderLeft: `3px solid ${healthColor}` }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={14} color={healthColor} aria-hidden="true" />
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Overall Data Health
              </span>
            </div>
            <span className={`badge ${healthBadge}`} style={{ fontSize: '0.65rem' }}>
              {isAllClean ? 'Ready' : 'Review'}
            </span>
          </div>
          <div style={{ fontSize: '1.15rem', fontWeight: 700, color: healthColor, marginTop: '4px' }}>
            {healthLabel}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.35' }}>
            {isAllClean ? 'Data is completely sanitized and ready for analysis.' : 'Review missing cells or duplicates before critical reporting.'}
          </div>
        </div>

      </div>
    </div>
  );
}
