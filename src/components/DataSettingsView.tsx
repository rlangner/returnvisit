import {
  Copy,
  Download,
  FileUp,
  Info,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import type { AppSettings, Person } from '../types/models';
import { formatRelativeDate } from '../utils/format';

interface DataSettingsViewProps {
  people: Person[];
  settings: AppSettings;
  storagePersisted: boolean;
  onUpdateSettings: (next: AppSettings) => void;
  onBackupFullDatabase: () => void;
  onCopyFullDatabaseJson: () => void;
  onOpenImport: () => void;
  onLoadSampleData: () => void;
}

export function DataSettingsView({
  people,
  settings,
  storagePersisted,
  onUpdateSettings,
  onBackupFullDatabase,
  onCopyFullDatabaseJson,
  onOpenImport,
  onLoadSampleData,
}: DataSettingsViewProps) {
  const totalVisits = people.reduce((acc, p) => acc + p.visits.length, 0);
  const mappedCount = people.filter((p) => p.location !== null).length;

  const backupOverdue = (() => {
    if (people.length === 0) return false;
    if (!settings.lastBackupAt) return true;
    const daysSince =
      (Date.now() - Date.parse(settings.lastBackupAt)) / (1000 * 60 * 60 * 24);
    return daysSince >= 14;
  })();

  return (
    <div className="scroll-view">
      <div className="container-narrow" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <div>
            <h1 className="page-title">Data &amp; Settings</h1>
            <p className="page-subtitle">
              All records stay locally on this device in portable JSON format
            </p>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-value">{people.length}</div>
            <div className="stat-label">People</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{totalVisits}</div>
            <div className="stat-label">Visits</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{mappedCount}</div>
            <div className="stat-label">Map Pins</div>
          </div>
        </div>

        {/* Backup & Share JSON */}
        <div className="form-section">
          <div className="form-section-title">
            <span>JSON Backup &amp; Sharing</span>
            <span
              className="status-badge"
              style={
                backupOverdue
                  ? { background: 'var(--warning-soft)', color: 'var(--warning)' }
                  : { background: 'var(--success-soft)', color: 'var(--success)' }
              }
            >
              Last backup: {formatRelativeDate(settings.lastBackupAt)}
            </span>
          </div>

          {backupOverdue && (
            <div className="info-banner" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
              Tip: Export a JSON backup to Files / iCloud Drive periodically so your records are safe if you switch phones or clear Safari data.
            </div>
          )}

          <button
            type="button"
            className="btn btn-primary btn-full"
            disabled={people.length === 0}
            onClick={onBackupFullDatabase}
          >
            <Download size={16} />
            Export / AirDrop Full Backup (.json)
          </button>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              className="btn btn-soft"
              onClick={onOpenImport}
            >
              <FileUp size={16} />
              Import JSON
            </button>
            <button
              type="button"
              className="btn"
              disabled={people.length === 0}
              onClick={onCopyFullDatabaseJson}
            >
              <Copy size={16} />
              Copy All JSON
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck
              size={15}
              style={{
                color: storagePersisted ? 'var(--success)' : 'var(--text-muted)',
                flexShrink: 0,
              }}
            />
            <p className="helper-text">
              On-device IndexedDB storage
              {storagePersisted
                ? ' (persistent storage granted).'
                : '. Add to iPhone Home Screen for best persistence.'}
            </p>
          </div>
        </div>

        {/* App Preferences */}
        <div className="settings-group">
          <div className="settings-row">
            <div>
              <div style={{ fontWeight: 700, fontSize: 14.5 }}>Distance Units</div>
              <div className="helper-text">Used for proximity badges &amp; Nearby list</div>
            </div>
            <div className="segmented-control" role="group" aria-label="Distance units">
              <button
                type="button"
                className={settings.units === 'imperial' ? 'active' : ''}
                onClick={() => onUpdateSettings({ ...settings, units: 'imperial' })}
              >
                mi / ft
              </button>
              <button
                type="button"
                className={settings.units === 'metric' ? 'active' : ''}
                onClick={() => onUpdateSettings({ ...settings, units: 'metric' })}
              >
                km / m
              </button>
            </div>
          </div>

          <div className="settings-row">
            <div>
              <div style={{ fontWeight: 700, fontSize: 14.5 }}>Appearance</div>
              <div className="helper-text">Light mode is high-contrast for outdoors</div>
            </div>
            <div className="segmented-control" role="group" aria-label="Color theme">
              <button
                type="button"
                className={settings.theme === 'system' ? 'active' : ''}
                onClick={() => onUpdateSettings({ ...settings, theme: 'system' })}
              >
                Auto
              </button>
              <button
                type="button"
                className={settings.theme === 'light' ? 'active' : ''}
                onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
              >
                Light
              </button>
              <button
                type="button"
                className={settings.theme === 'dark' ? 'active' : ''}
                onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
              >
                Dark
              </button>
            </div>
          </div>
        </div>

        {/* Sample Data Helper when Empty */}
        {people.length === 0 && (
          <div className="form-section">
            <h3 className="form-section-title">Try It Out</h3>
            <p className="helper-text">
              Want to preview the proximity map, heatmap, and JSON sharing right away? Load 5 sample return visits near your current location (or default area).
            </p>
            <button
              type="button"
              className="btn btn-soft"
              onClick={onLoadSampleData}
            >
              <Sparkles size={16} />
              Load Sample Return Visits
            </button>
          </div>
        )}

        {/* iPhone PWA Tips */}
        <div className="form-section">
          <h3 className="form-section-title" style={{ display: 'flex', gap: 6 }}>
            <Smartphone size={14} />
            iPhone Setup &amp; AirDrop Tips
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
            <div>
              <strong>Install as an App:</strong> Open this page in Safari on your iPhone, tap the{' '}
              <strong>Share</strong> button, and choose <strong>Add to Home Screen</strong>.
            </div>
            <div>
              <strong>Share via AirDrop or Messages:</strong> Tap <em>Share JSON</em> on any person, select a batch on the People tab, or export a full backup above. The iPhone Share Sheet opens directly to AirDrop, Messages, and Files.
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
              <Info size={15} style={{ flexShrink: 0, marginTop: 2, color: 'var(--accent)' }} />
              <span>
                <strong>Importing a received file:</strong> Save the AirDropped or texted{' '}
                <code>.json</code> file to Files, then tap <strong>Import JSON</strong> here to preview and Smart Merge it.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
