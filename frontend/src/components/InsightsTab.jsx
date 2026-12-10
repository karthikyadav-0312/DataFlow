import React, { useState } from 'react';
import { Terminal, ChevronDown, ChevronUp, Scale } from 'lucide-react';

export default function InsightsTab({ summary }) {
  const [expandedDetails, setExpandedDetails] = useState({});
  const [selectedPair, setSelectedPair] = useState(null);
  const [showTechnicalNumbers, setShowTechnicalNumbers] = useState(false);

  if (!summary) return null;
  const { insights, correlation, overview } = summary;

  const totalRecords = overview.total_records ?? overview.total_rows ?? 0;
  const totalVars = overview.total_columns ?? 0;

  const toggleDetails = (idx) => {
    setExpandedDetails((prev) => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  const getBadgeStyle = (label = '') => {
    const l = label.toLowerCase();
    if (l.includes('strong positive')) return { badgeClass: 'badge-primary', color: 'var(--accent-primary)' };
    if (l.includes('weak positive')) return { badgeClass: 'badge-cyan', color: '#38BDF8' };
    if (l.includes('strong negative')) return { badgeClass: 'badge-rose', color: 'var(--accent-rose)' };
    if (l.includes('weak negative')) return { badgeClass: 'badge-amber', color: 'var(--accent-amber)' };
    if (l.includes('clean') || l.includes('quality')) return { badgeClass: 'badge-emerald', color: 'var(--accent-emerald)' };
    return { badgeClass: 'badge-slate', color: 'var(--text-muted)' };
  };

  const getPairExplanation = (colA, colB, val) => {
    const cleanA = colA.replace(/_/g, ' ');
    const cleanB = colB.replace(/_/g, ' ');
    
    if (Math.abs(val) >= 0.7) {
      if (val > 0) {
        return {
          strength: 'Strong Positive',
          desc: `As ${cleanA} increases, ${cleanB} strongly tends to increase as well. Both metrics consistently rise together.`,
          rVal: val
        };
      } else {
        return {
          strength: 'Strong Negative',
          desc: `As ${cleanA} increases, ${cleanB} substantially decreases. High values in one correspond with low values in the other.`,
          rVal: val
        };
      }
    } else if (Math.abs(val) >= 0.35) {
      if (val > 0) {
        return {
          strength: 'Weak Positive',
          desc: `There is a moderate tendency for ${cleanB} to increase when ${cleanA} is higher, but the link is not strict.`,
          rVal: val
        };
      } else {
        return {
          strength: 'Weak Negative',
          desc: `Higher ${cleanA} tends to moderately correspond with slightly lower ${cleanB}.`,
          rVal: val
        };
      }
    } else {
      return {
        strength: 'No Clear Relationship',
        desc: `${cleanA} and ${cleanB} show little to no noticeable connection. Changes in one do not reliably predict the other.`,
        rVal: val
      };
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      
      {/* 1. Executive Summary in Plain English */}
      <div className="analytics-card" style={{ padding: '22px', borderLeft: '3px solid var(--accent-primary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-xs)', background: 'var(--accent-primary-subtle)', border: '1px solid var(--accent-primary-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Terminal size={16} color="var(--accent-primary)" aria-hidden="true" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Executive Findings & Plain-English Synthesis
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Every technical metric translated into understandable explanations for non-technical users.
            </p>
          </div>
        </div>

        <p style={{ fontSize: '0.92rem', lineHeight: '1.6', color: 'var(--text-main)', marginBottom: '14px' }}>
          Analyzed <strong style={{ fontFamily: 'var(--font-mono)' }}>{totalRecords.toLocaleString()} individual records</strong> across <strong style={{ fontFamily: 'var(--font-mono)' }}>{totalVars} variables</strong>.
          {overview.missing_values === 0 
            ? " The dataset is 100% complete with no missing values or duplicate entries."
            : ` Found ${overview.missing_values.toLocaleString()} blank cells and ${overview.duplicate_records.toLocaleString()} duplicates.`
          }
        </p>

        {/* 2. Prominent Correlation vs Causation Warning Box */}
        <div style={{
          background: 'rgba(56, 189, 248, 0.08)',
          border: '1px solid var(--accent-primary-border)',
          borderRadius: 'var(--radius-sm)',
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '12px'
        }}>
          <Scale size={18} color="var(--accent-primary)" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
            <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '2px' }}>
              Important: Correlation Does Not Prove Causation
            </strong>
            When two variables show a strong relationship (e.g. larger floor area and longer construction days), it simply means they move in tandem. It does <em>not</em> prove that one directly causes the other — an underlying factor (such as building scale or structural complexity) usually drives both.
          </div>
        </div>
      </div>

      {/* 3. Discovered Relationships (Beginner-Friendly Cards) */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Key Discovered Insights ({insights.length})
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Explanations derived from your dataset in plain language.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '14px' }}>
          {insights.map((item, idx) => {
            const { badgeClass, color } = getBadgeStyle(item.badge);
            const isExpanded = !!expandedDetails[idx];
            return (
              <div 
                key={idx} 
                className="analytics-card" 
                style={{ 
                  padding: '18px 20px', 
                  borderLeft: `3px solid ${color}`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span className={`badge ${badgeClass}`} style={{ fontSize: '0.72rem' }}>
                      {item.badge}
                    </span>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-dim)' }}>
                      {item.type === 'correlation' ? 'Variable Relationship' : item.type === 'distribution' ? 'Group Share' : 'Data Profile'}
                    </span>
                  </div>

                  {/* Main Title: Plain English Meaning */}
                  <h4 style={{ fontSize: '0.98rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text-main)', lineHeight: '1.4' }}>
                    {item.title}
                  </h4>

                  {/* Plain English explanation */}
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', lineHeight: '1.5', marginBottom: '12px' }}>
                    {item.description}
                  </p>
                </div>

                {/* Optional Advanced Details Accordion */}
                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '10px', marginTop: '4px' }}>
                  <button
                    type="button"
                    onClick={() => toggleDetails(idx)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--accent-primary)',
                      fontSize: '0.76rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: 0
                    }}
                    aria-expanded={isExpanded}
                  >
                    <span>{isExpanded ? 'Hide Technical Details' : 'View Statistical Details'}</span>
                    {isExpanded ? <ChevronUp size={13} aria-hidden="true" /> : <ChevronDown size={13} aria-hidden="true" />}
                  </button>

                  {isExpanded && (
                    <div className="animate-fade-in" style={{ marginTop: '8px', padding: '10px 12px', background: 'var(--bg-main)', borderRadius: 'var(--radius-xs)', fontSize: '0.76rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                      {item.details ? (
                        <>
                          {item.details.exact_r !== undefined && (
                            <div><strong>Pearson Coefficient (r):</strong> {item.details.exact_r > 0 ? `+${item.details.exact_r}` : item.details.exact_r}</div>
                          )}
                          {item.details.variable_1 && (
                            <div><strong>Pair:</strong> {item.details.variable_1} ↔ {item.details.variable_2}</div>
                          )}
                          {item.details.sample_size && (
                            <div><strong>Sample Size:</strong> {item.details.sample_size} records</div>
                          )}
                        </>
                      ) : (
                        <div><strong>Metric:</strong> {item.metric || 'Calculated deterministically via Pandas'}</div>
                      )}
                      <div style={{ marginTop: '4px', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        Evaluated using standard Pearson product-moment formula.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Interactive Correlation Heatmap & Explorer */}
      {correlation && correlation.columns && correlation.columns.length >= 2 && (
        <div className="analytics-card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>
                Interactive Relationship Heatmap
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Click or hover over any pair to see an instant plain-English explanation.
              </p>
            </div>

            {/* Beginner-friendly Color Legend */}
            <div style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'var(--accent-primary)' }} aria-hidden="true" />
                <strong>Strong Positive</strong> (Both rise together)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'var(--accent-rose)' }} aria-hidden="true" />
                <strong>Strong Negative</strong> (Opposite movements)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'var(--border-subtle)' }} aria-hidden="true" />
                <strong>Neutral / Weak</strong>
              </span>

              {/* View mode toggle */}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowTechnicalNumbers((p) => !p)}
                style={{ minHeight: '30px', fontSize: '0.74rem', padding: '3px 10px' }}
              >
                {showTechnicalNumbers ? 'Show Simple Labels' : 'Show Exact Decimals'}
              </button>
            </div>
          </div>

          {/* Active Tooltip / Inspection Card */}
          {selectedPair && (
            <div className="animate-fade-in" style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--accent-primary-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '14px 18px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span className={`badge ${selectedPair.strength.includes('Positive') ? 'badge-primary' : selectedPair.strength.includes('Negative') ? 'badge-rose' : 'badge-slate'}`}>
                    {selectedPair.strength}
                  </span>
                  <strong style={{ fontSize: '0.92rem', color: 'var(--text-main)' }}>
                    {selectedPair.colA} & {selectedPair.colB}
                  </strong>
                </div>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {selectedPair.desc}
                </p>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0, fontFamily: 'var(--font-mono)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Exact Correlation</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  {selectedPair.rVal > 0 ? `+${selectedPair.rVal.toFixed(2)}` : selectedPair.rVal.toFixed(2)}
                </div>
              </div>
            </div>
          )}

          {/* Matrix Table */}
          <div className="custom-table-container">
            <table className="custom-table" aria-label="Correlation matrix heatmap">
              <thead>
                <tr>
                  <th scope="col" style={{ background: '#090F1B' }}>Metric Pair</th>
                  {correlation.columns.map((c) => (
                    <th scope="col" key={c} style={{ textAlign: 'center', fontSize: '0.74rem' }} translate="no">
                      {c.replace(/_/g, ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {correlation.columns.map((rowCol, rIdx) => (
                  <tr key={rowCol}>
                    <th scope="row" style={{ fontWeight: 600, color: 'var(--text-main)', background: '#090F1B', fontSize: '0.78rem', padding: '10px 14px' }} translate="no">
                      {rowCol.replace(/_/g, ' ')}
                    </th>
                    {correlation.columns.map((colCol, cIdx) => {
                      const val = correlation.matrix[rIdx][cIdx];
                      const isSelf = rIdx === cIdx;
                      let cellBg = 'transparent';
                      let cellColor = 'var(--text-main)';
                      if (!isSelf) {
                        if (val >= 0.7) cellBg = 'rgba(56, 189, 248, 0.28)';
                        else if (val >= 0.35) cellBg = 'rgba(56, 189, 248, 0.12)';
                        else if (val <= -0.7) cellBg = 'rgba(244, 63, 94, 0.28)';
                        else if (val <= -0.35) cellBg = 'rgba(244, 63, 94, 0.12)';
                      } else {
                        cellColor = 'var(--text-dim)';
                      }

                      const pairInfo = getPairExplanation(rowCol, colCol, val);
                      const isSelected = selectedPair && selectedPair.colA === rowCol && selectedPair.colB === colCol;

                      return (
                        <td 
                          key={colCol} 
                          onClick={() => !isSelf && setSelectedPair({ colA: rowCol, colB: colCol, ...pairInfo })}
                          onMouseEnter={() => !isSelf && setSelectedPair({ colA: rowCol, colB: colCol, ...pairInfo })}
                          style={{ 
                            textAlign: 'center', 
                            background: isSelected ? 'var(--accent-primary-subtle)' : cellBg, 
                            color: cellColor, 
                            fontFamily: 'var(--font-mono)', 
                            fontWeight: Math.abs(val) > 0.5 ? 650 : 400, 
                            fontSize: '0.78rem',
                            cursor: isSelf ? 'default' : 'pointer',
                            outline: isSelected ? '2px solid var(--accent-primary)' : 'none'
                          }}
                          title={isSelf ? 'Same variable' : `${rowCol} & ${colCol}: ${pairInfo.strength} (${val > 0 ? '+' : ''}${val.toFixed(2)})`}
                        >
                          {isSelf 
                            ? '—' 
                            : showTechnicalNumbers 
                            ? (val > 0 ? `+${val.toFixed(2)}` : val.toFixed(2))
                            : Math.abs(val) >= 0.7 
                            ? (val > 0 ? 'Strong +' : 'Strong -') 
                            : Math.abs(val) >= 0.35 
                            ? (val > 0 ? 'Weak +' : 'Weak -') 
                            : 'None'
                          }
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
