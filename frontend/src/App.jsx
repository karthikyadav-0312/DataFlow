import React, { useState } from 'react';
import Header from './components/Header';
import PythonDataBackground from './components/PythonDataBackground';
import UploadSection from './components/UploadSection';
import OverviewCards from './components/OverviewCards';
import DataPreviewTab from './components/DataPreviewTab';
import VisualizationsTab from './components/VisualizationsTab';
import InsightsTab from './components/InsightsTab';
import DataQualityTab from './components/DataQualityTab';
import ReportModal from './components/ReportModal';

import { BarChart2, FileSpreadsheet, Sparkles, ShieldCheck, Activity, RefreshCw, Download } from 'lucide-react';

export default function App() {
  const [datasetData, setDatasetData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // File Upload Handler (CSV / Excel)
  const handleFileUpload = async (file) => {
    setError(null);
    setIsLoading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      let data = null;
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        try {
          data = await res.json();
        } catch (_) {
          data = null;
        }
      }

      if (!res.ok) {
        let errorMsg = data?.detail;
        if (!errorMsg) {
          const rawText = await res.text().catch(() => '');
          if (res.status === 502 || res.status === 503 || res.status === 504 || res.status === 500) {
            errorMsg = rawText || `Cannot reach Python backend (${res.status} ${res.statusText || 'Server Error'}). Please ensure the backend is running on http://127.0.0.1:8000.`;
          } else {
            errorMsg = rawText || `File upload failed with status ${res.status} (${res.statusText || 'Error'}).`;
          }
        }
        throw new Error(errorMsg);
      }

      if (!data) {
        throw new Error('Server returned an empty or invalid response. Please verify that the Python backend is running.');
      }

      setDatasetData(data);
      setActiveTab('overview');
    } catch (err) {
      if (err.name === 'TypeError' && err.message.toLowerCase().includes('fetch')) {
        setError('Cannot connect to DataFlow backend at http://127.0.0.1:8000. Please start the backend using start.bat or "npm run backend".');
      } else {
        setError(err.message || 'An error occurred during file processing.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Sample Dataset Loader
  const handleLoadSample = async (sampleId) => {
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch(`/api/sample/${sampleId}`);
      let data = null;
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        try {
          data = await res.json();
        } catch (_) {
          data = null;
        }
      }

      if (!res.ok) {
        let errorMsg = data?.detail;
        if (!errorMsg) {
          const rawText = await res.text().catch(() => '');
          errorMsg = rawText || `Failed to load sample dataset (${res.status} ${res.statusText}).`;
        }
        throw new Error(errorMsg);
      }

      if (!data) {
        throw new Error('Server returned an empty response. Please verify that the Python backend is running.');
      }

      setDatasetData(data);
      setActiveTab('overview');
    } catch (err) {
      if (err.name === 'TypeError' && err.message.toLowerCase().includes('fetch')) {
        setError('Cannot connect to DataFlow backend at http://127.0.0.1:8000. Please start the backend using start.bat or "npm run backend".');
      } else {
        setError(err.message || 'An error occurred loading the sample dataset.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Reset to Upload Screen
  const handleReset = () => {
    setDatasetData(null);
    setError(null);
    setActiveTab('overview');
  };

  // Handler when dataset is cleaned via backend action
  const handleCleanComplete = (cleanedResult) => {
    setDatasetData((prev) => ({
      ...prev,
      summary: cleanedResult.summary,
      charts: cleanedResult.charts,
      preview: cleanedResult.preview,
      columns: cleanedResult.columns
    }));
  };

  // Download Dataset File (CSV or Excel)
  const handleDownloadDataset = (format = 'csv') => {
    if (!datasetData?.session_id) return;
    window.location.href = `/api/download?session_id=${datasetData.session_id}&format=${format}`;
  };

  return (
    <div className="app-container">
      {/* 3D Python Mathematical / Data Background Canvas */}
      <PythonDataBackground />

      {/* Header Navigation */}
      <Header
        currentFilename={datasetData?.filename}
        hasDataset={!!datasetData}
        isLoading={isLoading}
        onReset={handleReset}
        onDownloadDataset={handleDownloadDataset}
        onExportReport={() => setIsReportModalOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <main className="main-content">
        {!datasetData ? (
          /* Step 1: Upload / Explore Samples */
          <UploadSection
            onFileUpload={handleFileUpload}
            onLoadSample={handleLoadSample}
            isLoading={isLoading}
            error={error}
          />
        ) : (
          /* Step 2, 3, 4: Active Analytical Workspace */
          <div className="animate-fade-in">
            {/* Top Overview Cards */}
            <OverviewCards summary={datasetData.summary} />

            {/* Navigation Tabs */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
              <div className="nav-tabs">
                <button
                  id="tab-overview"
                  className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                  onClick={() => setActiveTab('overview')}
                >
                  <Activity size={15} />
                  <span>Executive Overview</span>
                </button>
                <button
                  id="tab-visualizations"
                  className={`tab-btn ${activeTab === 'visualizations' ? 'active' : ''}`}
                  onClick={() => setActiveTab('visualizations')}
                >
                  <BarChart2 size={15} />
                  <span>Matplotlib Visualizations ({datasetData.charts?.length || 0})</span>
                </button>
                <button
                  id="tab-preview"
                  className={`tab-btn ${activeTab === 'preview' ? 'active' : ''}`}
                  onClick={() => setActiveTab('preview')}
                >
                  <FileSpreadsheet size={15} />
                  <span>Data Table & Profiles</span>
                </button>
                <button
                  id="tab-insights"
                  className={`tab-btn ${activeTab === 'insights' ? 'active' : ''}`}
                  onClick={() => setActiveTab('insights')}
                >
                  <Sparkles size={15} />
                  <span>Synthesized Insights ({datasetData.summary?.insights?.length || 0})</span>
                </button>
                <button
                  id="tab-quality"
                  className={`tab-btn ${activeTab === 'quality' ? 'active' : ''}`}
                  onClick={() => setActiveTab('quality')}
                >
                  <ShieldCheck size={15} />
                  <span>Data Quality & Cleaning</span>
                </button>
              </div>

              {/* Quick action buttons */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  id="btn-workspace-export-analysis"
                  className="btn btn-primary"
                  onClick={() => setIsReportModalOpen(true)}
                  style={{
                    fontSize: '0.78rem',
                    padding: '6px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: 'linear-gradient(135deg, #10B981, #0EA5E9)',
                    border: 'none',
                    color: '#ffffff',
                    fontWeight: 600,
                    boxShadow: '0 0 10px rgba(16, 185, 129, 0.25)'
                  }}
                >
                  <Download size={13} />
                  <span>Export Analysis</span>
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={handleReset}
                  style={{ fontSize: '0.78rem', padding: '6px 12px' }}
                >
                  <RefreshCw size={12} />
                  <span>Switch File</span>
                </button>
              </div>
            </div>

            {/* Active Tab View */}
            {activeTab === 'overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <InsightsTab summary={datasetData.summary} />
                <VisualizationsTab
                  sessionId={datasetData.session_id}
                  charts={datasetData.charts}
                  columnsInfo={datasetData.summary.columns}
                  numericalCols={datasetData.summary.numerical_columns}
                  categoricalCols={datasetData.summary.categorical_columns}
                />
              </div>
            )}

            {activeTab === 'visualizations' && (
              <VisualizationsTab
                sessionId={datasetData.session_id}
                charts={datasetData.charts}
                columnsInfo={datasetData.summary.columns}
                numericalCols={datasetData.summary.numerical_columns}
                categoricalCols={datasetData.summary.categorical_columns}
              />
            )}

            {activeTab === 'preview' && (
              <DataPreviewTab
                sessionId={datasetData.session_id}
                summary={datasetData.summary}
                initialPreview={datasetData.preview}
                initialColumns={datasetData.columns}
                onDownloadDataset={handleDownloadDataset}
              />
            )}

            {activeTab === 'insights' && (
              <InsightsTab summary={datasetData.summary} />
            )}

            {activeTab === 'quality' && (
              <DataQualityTab
                sessionId={datasetData.session_id}
                summary={datasetData.summary}
                onCleanComplete={handleCleanComplete}
              />
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-main)', padding: '14px 28px', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-dim)', position: 'relative', zIndex: 2 }}>
        DataFlow &bull; Python Data Science Platform (FastAPI · Pandas · NumPy · Matplotlib) &bull; Production Architecture
      </footer>

      {/* Report Modal */}
      {datasetData && (
        <ReportModal
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
          summary={datasetData.summary}
          filename={datasetData.filename}
          charts={datasetData.charts}
        />
      )}
    </div>
  );
}
