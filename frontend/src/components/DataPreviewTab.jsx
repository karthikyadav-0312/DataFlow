import React, { useState, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, FileSpreadsheet, Activity, X } from 'lucide-react';

export default function DataPreviewTab({ sessionId, summary, initialPreview, initialColumns, onDownloadDataset }) {
  const [viewMode, setViewMode] = useState('data'); // 'data' or 'stats'
  const [dataRows, setDataRows] = useState(initialPreview || []);
  const columns = initialColumns || [];
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(summary?.overview?.total_rows || 0);
  const [isFetching, setIsFetching] = useState(false);

  // Fetch paginated records when page or search query changes
  useEffect(() => {
    if (!sessionId) return;
    let isCancelled = false;
    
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
            if (!isCancelled && json && json.data) {
              setDataRows(json.data);
              setTotalPages(json.total_pages || 1);
              setTotalRecords(json.total_records || 0);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load dataset page:', err);
      } finally {
        if (!isCancelled) {
          setIsFetching(false);
        }
      }
    };

    const timer = setTimeout(() => {
      fetchPage();
    }, 200);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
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
            type="button"
            className={`tab-btn ${viewMode === 'data' ? 'active' : ''}`}
            onClick={() => setViewMode('data')}
            aria-label="View raw dataset records table"
          >
            <FileSpreadsheet size={15} aria-hidden="true" />
            <span>Dataset Records ({totalRecords.toLocaleString()})</span>
          </button>
          <button
            id="btn-preview-col-profiles"
            type="button"
            className={`tab-btn ${viewMode === 'stats' ? 'active' : ''}`}
            onClick={() => setViewMode('stats')}
            aria-label="View variable statistical profiles"
          >
            <Activity size={15} aria-hidden="true" />
            <span>Variable Profiles & Metrics ({columnsInfo.length})</span>
          </button>
        </div>

        {/* Export Buttons */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button 
            id="btn-download-csv"
            type="button"
            className="btn btn-secondary" 
            onClick={() => onDownloadDataset('csv')}
            aria-label="Export cleaned dataset as CSV"
          >
            Export CSV
          </button>
          <button 
            id="btn-download-xlsx"
            type="button"
            className="btn btn-emerald" 
            onClick={() => onDownloadDataset('xlsx')}
            aria-label="Export cleaned dataset as formatted Excel"
          >
            Export Excel (.xlsx)
          </button>
        </div>
      </div>

      {viewMode === 'data' ? (
        <>
          {/* Search & Pagination Filter Row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
            <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
              <label htmlFor="input-search-data" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>
                Search records
              </label>
              <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} aria-hidden="true" />
              <input
                id="input-search-data"
                type="search"
                placeholder="Filter across records..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="form-input"
                style={{ paddingLeft: '34px', paddingRight: searchQuery ? '32px' : '12px' }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  style={{
                    position: 'absolute',
                    right: '8px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                  aria-label="Clear search input"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <label htmlFor="select-page-size">Per page:</label>
                <select
                  id="select-page-size"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="form-select"
                  style={{ width: 'auto', padding: '4px 8px', fontSize: '0.78rem' }}
                >
                  <option value={15}>15</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>

              <span>
                Page <strong style={{ color: 'var(--text-main)' }}>{currentPage}</strong> of <strong style={{ color: 'var(--text-main)' }}>{totalPages}</strong>
              </span>

              <div style={{ display: 'flex', gap: '4px' }}>
                <button
                  id="btn-page-prev"
                  type="button"
                  className="btn btn-secondary"
                  disabled={currentPage <= 1 || isFetching}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  style={{ minHeight: '32px', padding: '4px 8px' }}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                </button>
                <button
                  id="btn-page-next"
                  type="button"
                  className="btn btn-secondary"
                  disabled={currentPage >= totalPages || isFetching}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  style={{ minHeight: '32px', padding: '4px 8px' }}
                  aria-label="Next page"
                >
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Records Table */}
          <div className="custom-table-container" style={{ maxHeight: '520px' }}>
            <table className="custom-table" aria-label="Dataset observations">
              <thead>
                <tr>
                  <th scope="col" style={{ width: '48px', textAlign: 'center' }}>#</th>
                  {columns.map((col) => {
                    const meta = columnsInfo.find((c) => c.name === col);
                    const typeColor = meta?.type === 'numeric' ? 'var(--accent-primary)' : meta?.type === 'datetime' ? 'var(--accent-cyan)' : 'var(--accent-emerald)';
                    return (
                      <th scope="col" key={col}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span translate="no">{col}</span>
                          {meta && (
                            <span style={{ fontSize: '0.62rem', padding: '1px 5px', borderRadius: '3px', background: 'var(--bg-surface)', color: typeColor, border: '1px solid var(--border-subtle)', fontFamily: 'var(--font-mono)' }}>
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
                      <td style={{ textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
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
                    <td colSpan={columns.length + 1} style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
                      <p style={{ marginBottom: '12px' }}>No matching records found for "{searchQuery}".</p>
                      <button 
                        type="button" 
                        className="btn btn-secondary" 
                        onClick={() => setSearchQuery('')}
                        style={{ fontSize: '0.8rem' }}
                      >
                        Clear Search Filter
                      </button>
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
          <table className="custom-table" aria-label="Feature distributions and statistical parameters">
            <thead>
              <tr>
                <th scope="col">Variable</th>
                <th scope="col">Classification</th>
                <th scope="col">Missing Values</th>
                <th scope="col">Distinct Values</th>
                <th scope="col">Central Metric</th>
                <th scope="col">Spread [Min → Max]</th>
                <th scope="col">Skew & Outliers</th>
              </tr>
            </thead>
            <tbody>
              {columnsInfo.map((col) => {
                const stat = colStats[col.name] || {};
                const isNumeric = col.type === 'numeric' || col.type === 'boolean';
                return (
                  <tr key={col.name}>
                    <td>
                      <strong translate="no" style={{ color: 'var(--text-main)', fontSize: '0.85rem' }}>{col.name}</strong>
                      <div translate="no" style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>{col.raw_dtype}</div>
                    </td>
                    <td>
                      <span className={`badge ${col.type === 'numeric' ? 'badge-primary' : col.type === 'datetime' ? 'badge-cyan' : 'badge-emerald'}`}>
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
