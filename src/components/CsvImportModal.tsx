import { useEffect, useRef, useState } from 'react';
import { Upload, X, FileSpreadsheet, Download, CheckCircle2, AlertCircle } from 'lucide-react';
import { importStudentsCsvFile } from '../services/api';
import type { CsvImportReport } from '../types';

interface CsvImportModalProps {
  open: boolean;
  onClose: () => void;
  onImported: () => void;
}

const SAMPLE_CSV = `name,email,department,year,phone
Aarav Mehta,aarav.mehta@campus.edu,Computer Science,3,+1-555-0101
Sophia Chen,sophia.chen@campus.edu,Data Science,2,+1-555-0102
Liam Patel,liam.patel@campus.edu,Electrical Engineering,4,+1-555-0103`;

export function CsvImportModal({ open, onClose, onImported }: CsvImportModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [report, setReport] = useState<CsvImportReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !uploading) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, uploading, onClose]);

  if (!open) return null;

  const resetState = () => {
    setFile(null);
    setProgress(0);
    setReport(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleFileChange = (selected: File | null) => {
    setError(null);
    setReport(null);
    if (!selected) {
      setFile(null);
      return;
    }
    if (!selected.name.toLowerCase().endsWith('.csv')) {
      setError('Please select a valid .csv file.');
      setFile(null);
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError('File exceeds the 5 MB limit.');
      setFile(null);
      return;
    }
    setFile(selected);
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'campusconnect-students-template.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Select a CSV file before uploading.');
      return;
    }
    setUploading(true);
    setError(null);
    setReport(null);
    setProgress(25);

    const ticker = window.setInterval(() => {
      setProgress((prev) => (prev < 85 ? prev + 15 : prev));
    }, 180);

    try {
      const result = await importStudentsCsvFile(file);
      window.clearInterval(ticker);
      setProgress(100);
      setReport(result);
      if (result.successCount > 0) {
        onImported();
      }
    } catch (err) {
      window.clearInterval(ticker);
      setProgress(0);
      setError(err instanceof Error ? err.message : 'Failed to import CSV file.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="csv-import-title"
      onClick={() => !uploading && onClose()}
    >
      <div
        className="w-full max-w-xl rounded-xl border p-6 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-main)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <FileSpreadsheet className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--accent-primary)' }} />
            <div>
              <h2 id="csv-import-title" className="font-heading text-lg font-semibold">
                Import Students via CSV
              </h2>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                Required columns: <span className="font-mono-code">name, email, department, year, phone</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={uploading}
            onClick={() => {
              resetState();
              onClose();
            }}
            className="rounded-lg p-1.5 hover:opacity-80 disabled:opacity-40"
            style={{ color: 'var(--text-muted)' }}
            aria-label="Close import dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5">
          <label
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-8 text-center transition-colors"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: file ? 'var(--accent-primary)' : 'var(--border-strong)',
            }}
          >
            <Upload className="h-6 w-6" style={{ color: 'var(--accent-secondary)' }} />
            <span className="mt-3 text-sm font-medium">
              {file ? file.name : 'Click to choose a CSV file'}
            </span>
            <span className="mt-1 text-xs" style={{ color: 'var(--text-subtle)' }}>
              {file
                ? `${(file.size / 1024).toFixed(1)} KB selected`
                : 'Maximum file size 5 MB · up to 2,000 rows'}
            </span>
            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
            />
          </label>

          <div className="mt-3 flex items-center justify-between">
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
              style={{ color: 'var(--accent-secondary)' }}
            >
              <Download className="h-3.5 w-3.5" />
              Download sample CSV template
            </button>
            {file && (
              <button
                type="button"
                onClick={resetState}
                className="text-xs hover:underline"
                style={{ color: 'var(--text-subtle)' }}
              >
                Clear file
              </button>
            )}
          </div>
        </div>

        {uploading && (
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
              <span>Validating and inserting rows into MySQL...</span>
              <span className="tabular-nums">{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-input)' }}>
              <div
                className="h-full transition-all duration-200"
                style={{ width: `${progress}%`, backgroundColor: 'var(--accent-primary)' }}
              />
            </div>
          </div>
        )}

        {error && (
          <div
            className="mt-4 flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              borderColor: 'rgba(239, 68, 68, 0.3)',
              color: 'var(--status-danger)',
            }}
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {report && (
          <div
            className="mt-4 rounded-xl border p-4"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center gap-2 text-sm font-medium">
              <CheckCircle2 className="h-4 w-4" style={{ color: 'var(--status-success)' }} />
              <span>Import Summary</span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg border p-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
                <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>Total Rows</p>
                <p className="font-heading mt-0.5 text-lg font-semibold tabular-nums">{report.totalRows}</p>
              </div>
              <div className="rounded-lg border p-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
                <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>Inserted</p>
                <p className="font-heading mt-0.5 text-lg font-semibold tabular-nums" style={{ color: 'var(--status-success)' }}>
                  {report.successCount}
                </p>
              </div>
              <div className="rounded-lg border p-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
                <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>Failed</p>
                <p className="font-heading mt-0.5 text-lg font-semibold tabular-nums" style={{ color: report.failedCount > 0 ? 'var(--status-danger)' : 'var(--text-muted)' }}>
                  {report.failedCount}
                </p>
              </div>
            </div>

            {report.errors.length > 0 && (
              <div className="mt-3 max-h-40 overflow-y-auto rounded-lg border p-2.5 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
                <p className="mb-1.5 font-medium" style={{ color: 'var(--text-main)' }}>
                  Row Validation Errors
                </p>
                <ul className="space-y-1.5">
                  {report.errors.map((errItem, idx) => (
                    <li key={idx} style={{ color: 'var(--text-muted)' }}>
                      <span className="font-mono-code" style={{ color: 'var(--status-danger)' }}>
                        Row {errItem.row}
                      </span>
                      {errItem.email ? ` (${errItem.email})` : ''}: {errItem.reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={uploading}
            onClick={() => {
              resetState();
              onClose();
            }}
            className="rounded-lg border px-4 py-2 text-sm font-medium whitespace-nowrap"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-main)',
            }}
          >
            {report ? 'Close' : 'Cancel'}
          </button>
          {!report && (
            <button
              type="button"
              disabled={!file || uploading}
              onClick={handleUpload}
              className="rounded-lg px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--button-text)',
              }}
            >
              {uploading ? 'Importing...' : 'Start Import'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
