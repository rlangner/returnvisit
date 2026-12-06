import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ClipboardPaste,
  FileUp,
  GitMerge,
  RefreshCw,
  X,
} from 'lucide-react';
import type { Person } from '../types/models';
import {
  analyzeImport,
  parseImportJson,
  type ParseImportResult,
} from '../services/sharing';
import { getFullAddress, getPersonDisplayName } from '../utils/format';

type ImportMode = 'merge' | 'replace';

interface ImportModalProps {
  existingPeople: Person[];
  onConfirmImport: (incoming: Person[], mode: ImportMode) => Promise<void> | void;
  onClose: () => void;
}

export function ImportModal({
  existingPeople,
  onConfirmImport,
  onClose,
}: ImportModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [rawText, setRawText] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [parseResult, setParseResult] = useState<ParseImportResult | null>(null);
  const [mode, setMode] = useState<ImportMode>('merge');
  const [importing, setImporting] = useState(false);

  const preview = useMemo(() => {
    if (!parseResult || !parseResult.ok) return null;
    return analyzeImport(existingPeople, parseResult.records);
  }, [existingPeople, parseResult]);

  const handleAnalyzeText = (text: string, sourceFileName?: string) => {
    setRawText(text);
    if (sourceFileName !== undefined) setFileName(sourceFileName);
    if (!text.trim()) {
      setParseResult(null);
      return;
    }
    const result = parseImportJson(text);
    setParseResult(result);
    if (result.ok) {
      setMode('merge');
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      handleAnalyzeText(content, file.name);
    } catch {
      setParseResult({ ok: false, error: 'Could not read the selected file.' });
    }
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        handleAnalyzeText(text, undefined);
      }
    } catch {
      // Clipboard API may be blocked; user can paste manually into textarea
    }
  };

  const handleConfirm = async () => {
    if (!parseResult || !parseResult.ok) return;
    setImporting(true);
    try {
      await onConfirmImport(parseResult.records, mode);
      onClose();
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Import JSON Records"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <h2 className="sheet-title">Import Shared JSON</h2>
          <button
            type="button"
            className="btn btn-icon"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sheet-body">
          {/* File Picker & Paste Area */}
          <div className="form-section">
            <h3 className="form-section-title">1. Load JSON File or Paste Text</h3>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json,text/plain"
              style={{ display: 'none' }}
              onChange={handleFileSelected}
            />

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => fileInputRef.current?.click()}
              >
                <FileUp size={16} />
                Choose .json File
              </button>
              <button
                type="button"
                className="btn btn-soft"
                onClick={() => void handlePasteFromClipboard()}
              >
                <ClipboardPaste size={16} />
                Paste
              </button>
            </div>

            {fileName && (
              <p className="helper-text">
                Loaded file: <strong>{fileName}</strong>
              </p>
            )}

            <div className="field">
              <label htmlFor="import-json-text">Or paste JSON from Messages</label>
              <textarea
                id="import-json-text"
                className="textarea"
                style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 12.5 }}
                placeholder='{"schema": "return-visit", "records": [...]}'
                value={rawText}
                onChange={(e) => handleAnalyzeText(e.target.value, undefined)}
              />
            </div>
          </div>

          {parseResult && !parseResult.ok && (
            <div className="error-banner">{parseResult.error}</div>
          )}

          {/* Import Preview */}
          {parseResult && parseResult.ok && preview && (
            <>
              {parseResult.warnings.length > 0 && (
                <div className="info-banner">
                  {parseResult.warnings.join(' ')}
                </div>
              )}

              <div className="form-section">
                <h3 className="form-section-title">2. Preview ({preview.totalIncoming} Found)</h3>

                <div className="stat-grid">
                  <div className="stat-card">
                    <div className="stat-value" style={{ color: 'var(--success)' }}>
                      +{preview.newPeopleCount}
                    </div>
                    <div className="stat-label">New People</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value" style={{ color: 'var(--accent)' }}>
                      {preview.matchedPeopleCount}
                    </div>
                    <div className="stat-label">Existing Match</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value">
                      +{preview.newVisitsOnExistingCount}
                    </div>
                    <div className="stat-label">Merged Visits</div>
                  </div>
                </div>

                {/* Mode Choice */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button
                    type="button"
                    className={`status-option ${mode === 'merge' ? 'active' : ''}`}
                    style={{
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      padding: '10px 12px',
                      height: 'auto',
                    }}
                    onClick={() => setMode('merge')}
                  >
                    <GitMerge size={16} style={{ flexShrink: 0 }} />
                    <div>
                      <div>Smart Merge (Recommended)</div>
                      <div className="helper-text" style={{ fontWeight: 400 }}>
                        Adds new people and merges visit logs for matching records without deleting existing data.
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    className={`status-option ${mode === 'replace' ? 'active' : ''}`}
                    style={{
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      padding: '10px 12px',
                      height: 'auto',
                      borderColor: mode === 'replace' ? 'var(--danger)' : undefined,
                      background: mode === 'replace' ? 'var(--danger-soft)' : undefined,
                      color: mode === 'replace' ? 'var(--danger)' : undefined,
                    }}
                    onClick={() => setMode('replace')}
                  >
                    <RefreshCw size={16} style={{ flexShrink: 0 }} />
                    <div>
                      <div>Replace All Existing Data</div>
                      <div className="helper-text" style={{ fontWeight: 400 }}>
                        Overwrites all {existingPeople.length} records currently on this device (best for restoring a full backup).
                      </div>
                    </div>
                  </button>
                </div>

                {mode === 'replace' && existingPeople.length > 0 && (
                  <div className="error-banner" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <AlertTriangle size={16} style={{ flexShrink: 0 }} />
                    <span>
                      This will permanently replace your current {existingPeople.length} local{' '}
                      {existingPeople.length === 1 ? 'record' : 'records'}.
                    </span>
                  </div>
                )}

                {/* Record List Preview */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    maxHeight: 200,
                    overflowY: 'auto',
                  }}
                >
                  {preview.items.map((item) => (
                    <div
                      key={item.incoming.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        padding: '8px 10px',
                        borderRadius: 10,
                        background: 'var(--surface-subtle)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: 13.5,
                            fontWeight: 700,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {getPersonDisplayName(item.incoming)}
                        </div>
                        <div
                          className="helper-text"
                          style={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {getFullAddress(item.incoming)}
                        </div>
                      </div>
                      <span
                        className="status-badge"
                        style={
                          item.matchedExisting
                            ? {
                                background: 'var(--accent-soft)',
                                color: 'var(--accent)',
                              }
                            : {
                                background: 'var(--success-soft)',
                                color: 'var(--success)',
                              }
                        }
                      >
                        {item.matchedExisting
                          ? item.newVisitsCount > 0
                            ? `Merge (+${item.newVisitsCount} visits)`
                            : 'Match (update)'
                          : `New (${item.incoming.visits.length}v)`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="sheet-footer">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className={`btn ${mode === 'replace' ? 'btn-danger' : 'btn-primary'}`}
            style={{ flex: 1 }}
            disabled={!parseResult || !parseResult.ok || importing}
            onClick={() => void handleConfirm()}
          >
            {importing
              ? 'Importing…'
              : mode === 'replace'
              ? `Replace All (${parseResult && parseResult.ok ? parseResult.records.length : 0})`
              : `Merge ${parseResult && parseResult.ok ? parseResult.records.length : 0} Record${
                  parseResult && parseResult.ok && parseResult.records.length === 1
                    ? ''
                    : 's'
                }`}
          </button>
        </div>
      </div>
    </div>
  );
}
