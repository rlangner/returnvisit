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
import { getTranslations } from '../i18n/translations';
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
  const t = getTranslations(settings.language);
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
      <div
        className="container-narrow"
        style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
      >
        <div className="page-header" style={{ marginBottom: 0 }}>
          <div>
            <h1 className="page-title">{t.data.title}</h1>
            <p className="page-subtitle">{t.data.subtitle}</p>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-value">{people.length}</div>
            <div className="stat-label">{t.data.statPeople}</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{totalVisits}</div>
            <div className="stat-label">{t.data.statVisits}</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{mappedCount}</div>
            <div className="stat-label">{t.data.statMapPins}</div>
          </div>
        </div>

        {/* Backup & Share JSON */}
        <div className="form-section">
          <div className="form-section-title">
            <span>{t.data.backupSection}</span>
            <span
              className="status-badge"
              style={
                backupOverdue
                  ? { background: 'var(--warning-soft)', color: 'var(--warning)' }
                  : { background: 'var(--success-soft)', color: 'var(--success)' }
              }
            >
              {t.data.lastBackup(
                formatRelativeDate(settings.lastBackupAt, settings.language)
              )}
            </span>
          </div>

          {backupOverdue && (
            <div
              className="info-banner"
              style={{
                background: 'var(--warning-soft)',
                color: 'var(--warning)',
              }}
            >
              {t.data.backupReminder}
            </div>
          )}

          <button
            type="button"
            className="btn btn-primary btn-full"
            disabled={people.length === 0}
            onClick={onBackupFullDatabase}
          >
            <Download size={16} />
            {t.data.exportFullBackup}
          </button>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              className="btn btn-soft"
              onClick={onOpenImport}
            >
              <FileUp size={16} />
              {t.data.importJson}
            </button>
            <button
              type="button"
              className="btn"
              disabled={people.length === 0}
              onClick={onCopyFullDatabaseJson}
            >
              <Copy size={16} />
              {t.data.copyAllJson}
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
              {t.data.storageIndexedDb}
              {storagePersisted
                ? t.data.storagePersistedSuffix
                : t.data.storageAddHomeSuffix}
            </p>
          </div>
        </div>

        {/* App Preferences */}
        <div className="settings-group">
          <div className="settings-row">
            <div>
              <div style={{ fontWeight: 700, fontSize: 14.5 }}>
                {t.data.languageTitle}
              </div>
              <div className="helper-text">{t.data.languageSubtitle}</div>
            </div>
            <div
              className="segmented-control"
              role="group"
              aria-label={t.data.languageTitle}
            >
              <button
                type="button"
                className={settings.language === 'en' ? 'active' : ''}
                onClick={() => onUpdateSettings({ ...settings, language: 'en' })}
              >
                English
              </button>
              <button
                type="button"
                className={settings.language === 'es' ? 'active' : ''}
                onClick={() => onUpdateSettings({ ...settings, language: 'es' })}
              >
                Español
              </button>
            </div>
          </div>

          <div className="settings-row">
            <div>
              <div style={{ fontWeight: 700, fontSize: 14.5 }}>
                {t.data.unitsTitle}
              </div>
              <div className="helper-text">{t.data.unitsSubtitle}</div>
            </div>
            <div
              className="segmented-control"
              role="group"
              aria-label={t.data.unitsTitle}
            >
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
              <div style={{ fontWeight: 700, fontSize: 14.5 }}>
                {t.data.appearanceTitle}
              </div>
              <div className="helper-text">{t.data.appearanceSubtitle}</div>
            </div>
            <div
              className="segmented-control"
              role="group"
              aria-label={t.data.appearanceTitle}
            >
              <button
                type="button"
                className={settings.theme === 'system' ? 'active' : ''}
                onClick={() => onUpdateSettings({ ...settings, theme: 'system' })}
              >
                {t.data.themeAuto}
              </button>
              <button
                type="button"
                className={settings.theme === 'light' ? 'active' : ''}
                onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
              >
                {t.data.themeLight}
              </button>
              <button
                type="button"
                className={settings.theme === 'dark' ? 'active' : ''}
                onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
              >
                {t.data.themeDark}
              </button>
            </div>
          </div>
        </div>

        {/* Sample Data Helper when Empty */}
        {people.length === 0 && (
          <div className="form-section">
            <h3 className="form-section-title">{t.data.tryItOutTitle}</h3>
            <p className="helper-text">{t.data.tryItOutDesc}</p>
            <button
              type="button"
              className="btn btn-soft"
              onClick={onLoadSampleData}
            >
              <Sparkles size={16} />
              {t.data.loadSampleButton}
            </button>
          </div>
        )}

        {/* iPhone PWA Tips */}
        <div className="form-section">
          <h3 className="form-section-title" style={{ display: 'flex', gap: 6 }}>
            <Smartphone size={14} />
            {t.data.tipsTitle}
          </h3>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              fontSize: 13.5,
              color: 'var(--text-secondary)',
              lineHeight: 1.45,
            }}
          >
            <div>
              <strong>{t.data.tipInstallLabel}</strong>
              {t.data.tipInstallBodyBeforeShare}
              <strong>{t.data.tipInstallShare}</strong>
              {t.data.tipInstallMiddle}
              <strong>{t.data.tipInstallAddHome}</strong>.
            </div>
            <div>
              <strong>{t.data.tipShareLabel}</strong>
              {t.data.tipShareBodyBeforeEm}
              <em>{t.data.tipShareEm}</em>
              {t.data.tipShareBodyAfterEm}
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
              <Info
                size={15}
                style={{ flexShrink: 0, marginTop: 2, color: 'var(--accent)' }}
              />
              <span>
                <strong>{t.data.tipImportLabel}</strong>
                {t.data.tipImportBodyBeforeCode}
                <code>.json</code>
                {t.data.tipImportBodyMiddle}
                <strong>{t.data.tipImportAction}</strong>
                {t.data.tipImportBodyEnd}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
