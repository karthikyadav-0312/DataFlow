import React, { useState } from 'react';
import { X, Printer, FileText, Globe, Code, Download, CheckCircle2 } from 'lucide-react';

export default function ReportModal({ isOpen, onClose, summary, filename, charts }) {
  const [copiedNotification, setCopiedNotification] = useState(null);
  if (!isOpen || !summary) return null;

  const { overview, columns, insights, quality_issues, statistics } = summary;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadHtml = () => {
    const title = `${filename.replace(/\.[^/.]+$/, '')}_analysis_report`;
    const dateStr = new Date().toLocaleString();
    
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DataFlow Analysis Report - ${filename}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b1220; color: #f1f5f9; margin: 0; padding: 40px 20px; line-height: 1.6; }
    .container { max-width: 1040px; margin: 0 auto; background: #111c2e; border: 1px solid #26364a; border-radius: 12px; padding: 36px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
    h1 { color: #ffffff; font-size: 26px; margin-top: 0; margin-bottom: 6px; letter-spacing: -0.02em; }
    .subtitle { color: #94a3b8; font-size: 14px; margin-bottom: 24px; border-bottom: 1px solid #26364a; padding-bottom: 16px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 30px; }
    .card { background: #152338; border: 1px solid #26364a; border-radius: 8px; padding: 16px; }
    .card-label { font-size: 11px; text-transform: uppercase; color: #94a3b8; letter-spacing: 0.05em; font-weight: 600; margin-bottom: 4px; }
    .card-val { font-size: 22px; font-weight: 700; color: #f1f5f9; font-family: monospace; }
    .val-emerald { color: #2dd4a7; }
    .val-amber { color: #f59e0b; }
    .section-title { font-size: 18px; color: #38bdf8; margin-top: 32px; margin-bottom: 14px; border-bottom: 1px solid #26364a; padding-bottom: 8px; font-weight: 700; }
    .insight-box { background: #152338; border-left: 4px solid #38bdf8; border-radius: 6px; padding: 14px 18px; margin-bottom: 12px; }
    .insight-title { font-weight: 700; font-size: 15px; color: #f1f5f9; }
    .insight-desc { font-size: 13px; color: #94a3b8; margin-top: 4px; }
    .table-container { overflow-x: auto; margin-top: 14px; border: 1px solid #26364a; border-radius: 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; text-align: left; }
    th { background: #0e1726; color: #94a3b8; padding: 10px 14px; border-bottom: 1px solid #26364a; font-weight: 600; font-size: 11px; text-transform: uppercase; }
    td { padding: 10px 14px; border-bottom: 1px solid #1a283c; color: #f1f5f9; }
    tr:nth-child(even) { background: #132034; }
    .charts-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 20px; margin-top: 16px; }
    .chart-card { background: #152338; border: 1px solid #26364a; border-radius: 8px; padding: 16px; }
    .chart-title { font-size: 14px; font-weight: 600; color: #f1f5f9; margin-bottom: 10px; }
    .chart-img { width: 100%; border-radius: 6px; display: block; }
    .chart-desc { font-size: 12px; color: #94a3b8; margin-top: 8px; }
    .footer { text-align: center; margin-top: 40px; font-size: 12px; color: #64748b; border-top: 1px solid #26364a; padding-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>DataFlow Executive Analysis Report</h1>
    <div class="subtitle">Dataset: <strong>${filename}</strong> &bull; Generated: ${dateStr} &bull; Engine: Python (Pandas &bull; NumPy &bull; Matplotlib)</div>
    
    <div class="grid">
      <div class="card">
        <div class="card-label">Observations</div>
        <div class="card-val">${overview.total_rows.toLocaleString()}</div>
      </div>
      <div class="card">
        <div class="card-label">Variables</div>
        <div class="card-val">${overview.total_columns}</div>
      </div>
      <div class="card">
        <div class="card-label">Missing Cells</div>
        <div class="card-val ${overview.missing_pct > 0 ? 'val-amber' : 'val-emerald'}">${overview.missing_pct}%</div>
      </div>
      <div class="card">
        <div class="card-label">Quality Score</div>
        <div class="card-val val-emerald">${overview.quality_score}/100</div>
      </div>
    </div>

    <div class="section-title">Synthesized Statistical Insights</div>
    ${insights.map(ins => `
      <div class="insight-box">
        <div class="insight-title">${ins.title}</div>
        <div class="insight-desc">${ins.description}</div>
      </div>
    `).join('')}

    <div class="section-title">Data Quality & Health Audit</div>
    ${quality_issues.length === 0 ? '<p style="color: #2dd4a7;">No data quality anomalies detected. Dataset is clean and ready for analytical modeling.</p>' : quality_issues.map(q => `
      <div class="insight-box" style="border-left-color: ${q.severity === 'high' ? '#f43f5e' : '#f59e0b'};">
        <div class="insight-title">${q.type} (${q.severity.toUpperCase()})</div>
        <div class="insight-desc">${q.description} <br><strong>Recommendation:</strong> ${q.recommendation}</div>
      </div>
    `).join('')}

    <div class="section-title">Variable Statistical Profiles</div>
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Variable</th>
            <th>Type</th>
            <th>Missing (%)</th>
            <th>Unique Values</th>
            <th>Mean / Mode</th>
            <th>Spread [Min &rarr; Max]</th>
          </tr>
        </thead>
        <tbody>
          ${columns.map(col => {
            const stat = statistics[col.name] || {};
            const isNum = col.type === 'numeric' || col.type === 'boolean';
            const central = isNum ? (stat.mean !== undefined ? stat.mean.toLocaleString() : '-') : (stat.mode || '-');
            const range = isNum ? `[${stat.min ?? '-'} &rarr; ${stat.max ?? '-'}]` : 'Categorical';
            return `<tr>
              <td><strong>${col.name}</strong></td>
              <td>${col.type}</td>
              <td>${col.missing_count} (${col.missing_pct}%)</td>
              <td>${col.unique_count}</td>
              <td>${central}</td>
              <td>${range}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>

    <div class="section-title">Matplotlib Visualizations Gallery (${charts.length})</div>
    <div class="charts-grid">
      ${charts.map(ch => `
        <div class="chart-card">
          <div class="chart-title">${ch.title}</div>
          <img class="chart-img" src="${ch.image}" alt="${ch.title}" />
          <div class="chart-desc">${ch.description}</div>
        </div>
      `).join('')}
    </div>

    <div class="footer">
      Generated automatically by DataFlow Automated Data Intelligence Platform &bull; Python Data Science Pipeline
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    const exportObj = {
      dataset_filename: filename,
      exported_at: new Date().toISOString(),
      engine: 'DataFlow Python Analytics Engine (FastAPI · Pandas · NumPy · Matplotlib)',
      overview: overview,
      insights: insights,
      quality_issues: quality_issues,
      columns: columns,
      statistics: statistics,
      charts_metadata: charts.map(c => ({
        id: c.id,
        title: c.title,
        type: c.type,
        description: c.description
      }))
    };
    const jsonStr = JSON.stringify(exportObj, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename.replace(/\.[^/.]+$/, '')}_analysis_data.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadMarkdown = () => {
    let md = `# Data Analysis & Statistical Synthesis Report\n`;
    md += `**Dataset:** ${filename}\n`;
    md += `**Engine:** DataFlow (Python · Pandas · NumPy · Matplotlib)\n`;
    md += `**Generated:** ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}\n\n`;
    md += `---\n\n`;

    md += `## 1. Executive Summary & Profile\n`;
    md += `- **Total Observations:** ${overview.total_rows.toLocaleString()}\n`;
    md += `- **Total Variables:** ${overview.total_columns}\n`;
    md += `- **Total Data Cells:** ${overview.total_cells.toLocaleString()}\n`;
    md += `- **Missing Values:** ${overview.total_missing.toLocaleString()} (${overview.missing_pct}%)\n`;
    md += `- **Duplicate Rows:** ${overview.duplicate_rows.toLocaleString()} (${overview.duplicate_pct}%)\n`;
    md += `- **Quality Index:** ${overview.quality_score}/100\n`;
    md += `- **Memory Footprint:** ${overview.memory_usage}\n\n`;

    md += `## 2. Key Statistical Insights & Findings\n`;
    insights.forEach((ins, idx) => {
      md += `### ${idx + 1}. ${ins.title}\n`;
      md += `${ins.description}\n`;
      if (ins.metric) md += `*Metric:* ${ins.metric}\n\n`;
    });

    md += `## 3. Data Hygiene & Integrity Audit\n`;
    if (quality_issues.length === 0) {
      md += `Zero data quality issues identified. Baseline dataset is structurally clean.\n\n`;
    } else {
      quality_issues.forEach((q, idx) => {
        md += `- **${q.type}** (${q.severity.toUpperCase()}): ${q.description}\n`;
        md += `  *Recommended Action:* ${q.recommendation}\n`;
      });
      md += `\n`;
    }

    md += `## 4. Column Statistical Profiles\n\n`;
    md += `| Variable | Type | Missing (%) | Unique | Mean / Mode | Range [Min → Max] |\n`;
    md += `|---|---|---|---|---|---|\n`;
    columns.forEach((col) => {
      const stat = statistics[col.name] || {};
      const isNum = col.type === 'numeric' || col.type === 'boolean';
      const central = isNum ? (stat.mean?.toLocaleString() || '-') : (stat.mode || '-');
      const range = isNum ? `[${stat.min} → ${stat.max}]` : 'Categorical';
      md += `| ${col.name} | ${col.type} | ${col.missing_count} (${col.missing_pct}%) | ${col.unique_count} | ${central} | ${range} |\n`;
    });
    md += `\n`;

    md += `## 5. Visualizations Generated\n`;
    charts.forEach((ch, idx) => {
      md += `${idx + 1}. **${ch.title}** (${ch.type.toUpperCase()}): ${ch.description}\n`;
    });
    md += `\n---\n*Generated by DataFlow Platform*\n`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename.replace(/\.[^/.]+$/, '')}_analysis_report.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(11, 18, 32, 0.88)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      padding: '20px'
    }} onClick={onClose}>
      <div 
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-hover)',
          borderRadius: 'var(--radius-md)',
          maxWidth: '1020px',
          width: '100%',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-lg)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header & Export Action Hub */}
        <div style={{
          padding: '16px 22px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          background: 'var(--bg-surface)'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Download size={18} color="var(--accent-emerald)" />
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                Export Analysis & Report
              </h2>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px', margin: 0 }}>
              Dataset: <strong style={{ color: 'var(--text-main)' }}>{filename}</strong> &bull; Complete Python Statistical Summary
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button 
              id="btn-export-html" 
              className="btn btn-primary" 
              onClick={handleDownloadHtml} 
              style={{
                fontSize: '0.78rem',
                background: 'linear-gradient(135deg, #10B981, #0EA5E9)',
                border: 'none',
                boxShadow: '0 0 10px rgba(16, 185, 129, 0.3)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
              title="Download standalone executive HTML document with embedded Matplotlib images"
            >
              <Globe size={14} />
              <span>Export HTML</span>
            </button>

            <button 
              id="btn-export-markdown" 
              className="btn btn-secondary" 
              onClick={handleDownloadMarkdown} 
              style={{ fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}
              title="Download GitHub-formatted markdown summary"
            >
              <FileText size={14} />
              <span>Markdown (.md)</span>
            </button>

            <button 
              id="btn-export-json" 
              className="btn btn-secondary" 
              onClick={handleDownloadJson} 
              style={{ fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}
              title="Download raw programmatic dataset analysis in JSON format"
            >
              <Code size={14} />
              <span>JSON Data</span>
            </button>

            <button 
              id="btn-print-report" 
              className="btn btn-secondary" 
              onClick={handlePrint} 
              style={{ fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}
              title="Print directly or save as PDF"
            >
              <Printer size={14} />
              <span>Print / PDF</span>
            </button>

            <button 
              className="btn btn-secondary" 
              onClick={onClose} 
              style={{ padding: '6px 8px' }}
              title="Close modal"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div style={{ padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }} id="printable-report">
          {/* Executive Header Box */}
          <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '14px' }}>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-main)' }}>
              Statistical Exploration & Findings Summary
            </h1>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Automated data science pipeline evaluated by Pandas, NumPy, and Matplotlib.
            </p>
          </div>

          {/* Metrics summary grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
            <div style={{ padding: '12px', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>OBSERVATIONS</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', fontFamily: 'var(--font-mono)' }}>{overview.total_rows.toLocaleString()}</div>
            </div>
            <div style={{ padding: '12px', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>VARIABLES</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', fontFamily: 'var(--font-mono)' }}>{overview.total_columns}</div>
            </div>
            <div style={{ padding: '12px', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>MISSING RATE</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: overview.missing_pct > 0 ? 'var(--accent-amber)' : 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>
                {overview.missing_pct}%
              </div>
            </div>
            <div style={{ padding: '12px', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xs)' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>QUALITY INDEX</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>
                {overview.quality_score}/100
              </div>
            </div>
          </div>

          {/* Key Findings List */}
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '10px', color: 'var(--text-main)' }}>
              Synthesized Patterns & Trends
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {insights.map((ins, idx) => (
                <div key={idx} style={{ padding: '12px 14px', background: 'var(--bg-surface)', borderLeft: '3px solid var(--accent-blue)', borderRadius: 'var(--radius-xs)' }}>
                  <strong style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}>{ins.title}</strong>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '3px' }}>{ins.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Embedded Charts Grid */}
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '10px', color: 'var(--text-main)' }}>
              Matplotlib Visual Figures
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '14px' }}>
              {charts.map((ch) => (
                <div key={ch.id} style={{ background: 'var(--bg-surface)', padding: '12px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-main)' }}>{ch.title}</div>
                  <img src={ch.image} alt={ch.title} style={{ width: '100%', borderRadius: '4px' }} />
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '5px' }}>{ch.description}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
