import React, { useState, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, FileSpreadsheet, Activity } from 'lucide-react';

export default function DataPreviewTab({ sessionId, summary, initialPreview, initialColumns, onDownloadDataset }) {
  const [viewMode, setViewMode] = useState('data'); // 'data' or 'stats'
  const [dataRows, setDataRows] = useState(initialPreview || []);
  const [columns, setColumns] = useState(initialColumns || []);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(summary?.overview?.total_rows || 0);
  const [isFetching, setIsFetching] = useState(false);

  // Fetch paginated records when page or search query changes
  useEffect(() => {
    if (!sessionId) return;
    
    const fetchPage = async () => {
      setIsFetching(true);
      try {
        const queryParams = new URLSearchParams({
          session_id: sessionId,
          page: currentPage.toString(),
          page_size: pageSize.toString(),
        });
        if (searchQuery.trim()) {
          queryParams.append('search', searchQuery.trim());
        }

        const res = await fetch(`/api/preview?${queryParams.toString()}`);
        if (res.ok) {
          const contentType = res.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const json = await res.json();
            if (json && json.data) {
              setDataRows(json.data);
              setTotalPages(json.total_pages || 1);
              setTotalRecords(json.total_records || 0);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load dataset page:', err);
      } finally {
        setIsFetching(false);
      }
    };

    const timer = setTimeout(() => {
      fetchPage();
    }, 200);

    return () => clearTimeout(timer);
  }, [sessionId, currentPage, pageSize, searchQuery]);

  const columnsInfo = summary?.columns || [];
  const colStats = summary?.statistics || {};

  return (
    <div className="analytics-card" style={{ padding: '20px' }}>
      {/* Tab Controls Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            id="btn-preview-data-table"
            className={`tab-btn ${viewMode === 'data' ? 'active' : ''}`}
            onClick={() => setViewMode('data')}
          >
            <FileSpreadsheet size={15} />
            <span>Dataset Records ({totalRecords.toLocaleString()})</span>
          </button>
          <button
            id="btn-preview-col-profiles"
            className={`tab-btn ${viewMode === 'stats' ? 'active' : ''}`}
            onClick={() => setViewMode('stats')}
          >
            <Activity size={15} />
            <span>Variable Profiles & Metrics ({columnsInfo.length})</span>
          </button>
        </div>

        {/* Download Buttons */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button 
            id="btn-download-csv"
            className="btn btn-secondary" 
            onClick={() => onDownloadDataset('csv')}
            style={{ fontSize: '0.78rem', padding: '6px 12px' }}
          >
            Export Cleaned CSV
          </button>
          <button 
            id="btn-download-xlsx"
            className="btn btn-outline-emerald" 
            onClick={() => onDownloadDataset('xlsx')}
            style={{ fontSize: '0.78rem', padding: '6px 12px' }}
          >
            Export Excel (.xlsx)
          </button>
        </div>
      </div>

      {viewMode === 'data' ? (
        <>
          {/* Search & Pagination Filter Row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
            <div style={{ position: 'relative', width: '300px', maxWidth: '100%' }}>
              <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                id="input-search-data"
                type="text"
                placeholder="Search across all records..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                style={{
                  width: '100%',
                  padding: '7px 10px 7px 32px',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-xs)',
                  color: 'var(--text-main)',
                  fontSize: '0.82rem',
                  outline: 'none'
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>Rows:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-xs)',
                    color: 'var(--text-main)',
                    padding: '4px 6px',
                    fontSize: '0.78rem'
                  }}
                >
                  <option value={15}>15</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>

              <span>
                Page <strong style={{ color: 'var(--text-main)' }}>{currentPage}</strong> of <strong style={{ color: 'var(--text-main)' }}>{totalPages}</strong>
              </span>

              <div style={{ display: 'flex', gap: '3px' }}>
                <button
                  id="btn-page-prev"
                  className="btn btn-secondary"
                  disabled={currentPage <= 1 || isFetching}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  style={{ padding: '5px 8px' }}
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  id="btn-page-next"
                  className="btn btn-secondary"
                  disabled={currentPage >= totalPages || isFetching}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  style={{ padding: '5px 8px' }}
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Records Table */}
          <div className="custom-table-container" style={{ maxHeight: '500px' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ width: '40px', textAlign: 'center' }}>#</th>
                  {columns.map((col) => {
                    const meta = columnsInfo.find((c) => c.name === col);
                    const typeColor = meta?.type === 'numeric' ? 'var(--accent-blue)' : meta?.type === 'datetime' ? 'var(--accent-cyan)' : 'var(--accent-emerald)';
                    return (
                      <th key={col}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span>{col}</span>
                          {meta && (
                            <span style={{ fontSize: '0.62rem', padding: '1px 4px', borderRadius: '3px', background: 'var(--bg-surface)', color: typeColor, border: '1px solid var(--border-subtle)' }}>
                              {meta.type}
                            </span>
                          )}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {dataRows.length > 0 ? (
                  dataRows.map((row, idx) => (
                    <tr key={idx}>
                      <td style={{ textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.72rem', fontFamily: 'var(--font-mono)' }}>
                        {(currentPage - 1) * pageSize + idx + 1}
                      </td>
                      {columns.map((col) => {
                        const val = row[col];
                        const isNull = val === null || val === undefined;
                        return (
                          <td key={col} style={{ color: isNull ? 'var(--accent-rose)' : 'var(--text-main)', fontStyle: isNull ? 'italic' : 'normal', fontFamily: typeof val === 'number' ? 'var(--font-mono)' : 'inherit' }}>
                            {isNull ? 'null' : String(val)}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={columns.length + 1} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                      No matching records found for "{searchQuery}".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        /* Variable Profiles & Descriptive Statistics Table */
        <div className="custom-table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Variable / Feature</th>
                <th>Classification</th>
                <th>Missing</th>
                <th>Distinct</th>
                <th>Central Metric</th>
                <th>Range / Dispersion</th>
                <th>Skew & Outliers</th>
              </tr>
            </thead>
            <tbody>
              {columnsInfo.map((col) => {
                const stat = colStats[col.name] || {};
                const isNumeric = col.type === 'numeric' || col.type === 'boolean';
                return (
                  <tr key={col.name}>
                    <td>
                      <strong style={{ color: 'var(--text-main)', fontSize: '0.85rem' }}>{col.name}</strong>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>{col.raw_dtype}</div>
                    </td>
                    <td>
                      <span className={`badge ${col.type === 'numeric' ? 'badge-blue' : col.type === 'datetime' ? 'badge-cyan' : 'badge-emerald'}`}>
                        {col.type}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>
                      {col.missing_count > 0 ? (
                        <span style={{ color: 'var(--accent-amber)', fontWeight: 600 }}>
                          {col.missing_count} ({col.missing_pct}%)
                        </span>
                      ) : (
                        <span style={{ color: 'var(--accent-emerald)' }}>0 (0%)</span>
                      )}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>
                      <strong>{col.unique_count.toLocaleString()}</strong>
                    </td>
                    <td>
                      {isNumeric ? (
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                          <div>Mean: <strong style={{ color: 'var(--text-main)' }}>{stat.mean?.toLocaleString()}</strong></div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Median: {stat.median?.toLocaleString()}</div>
                        </div>
                      ) : (
                        <div style={{ fontSize: '0.8rem' }}>
                          <div>Mode: <strong style={{ color: 'var(--text-main)' }}>{stat.mode || 'N/A'}</strong></div>
                        </div>
                      )}
                    </td>
                    <td>
                      {isNumeric ? (
                        <div style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)' }}>
                          <span>[{stat.min?.toLocaleString()} → {stat.max?.toLocaleString()}]</span>
                          <div style={{ color: 'var(--text-muted)' }}>Std: ±{stat.std?.toLocaleString()}</div>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-dim)' }}>Categorical</span>
                      )}
                    </td>
                    <td>
                      {isNumeric ? (
                        <div style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)' }}>
                          <div>Skew: <span style={{ color: Math.abs(stat.skewness || 0) > 1.0 ? 'var(--accent-amber)' : 'var(--text-muted)' }}>{stat.skewness}</span></div>
                          <div>Outliers: <span style={{ color: (stat.outliers_count || 0) > 0 ? 'var(--accent-amber)' : 'var(--text-muted)' }}>{stat.outliers_count || 0}</span></div>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-dim)' }}>—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
