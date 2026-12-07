import { useCallback, useEffect, useMemo, useState } from 'react';
import { Database, Map as MapIcon, Plus, Users } from 'lucide-react';
import {
  DEFAULT_SETTINGS,
  type AppSettings,
  type ExportScope,
  type Person,
  type Visit,
} from './types/models';
import { getTranslations } from './i18n/translations';
import {
  deleteManyPeople,
  deletePerson,
  getAllPeople,
  getSettings,
  replaceAllPeople,
  requestPersistentStorage,
  saveManyPeople,
  savePerson,
  saveSettings,
} from './services/db';
import {
  applySmartMerge,
  copyRecordsJsonToClipboard,
  shareRecordsAsJson,
} from './services/sharing';
import { useGeolocation } from './hooks/useGeolocation';
import { generateId } from './utils/format';
import { PeopleView } from './components/PeopleView';
import { MapView } from './components/MapView';
import { DataSettingsView } from './components/DataSettingsView';
import { PersonFormModal } from './components/PersonFormModal';
import { PersonDetailSheet } from './components/PersonDetailSheet';
import { ImportModal } from './components/ImportModal';

type TabId = 'people' | 'map' | 'data';

interface ToastState {
  message: string;
  undoAction?: () => void;
}

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('people');
  const [people, setPeople] = useState<Person[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [storagePersisted, setStoragePersisted] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [isSelectingPeople, setIsSelectingPeople] = useState(false);
  const [focusMapPersonId, setFocusMapPersonId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const t = getTranslations(settings.language);
  const geo = useGeolocation(activeTab === 'map', settings.language);

  const showToast = useCallback((message: string, undoAction?: () => void) => {
    setToast({ message, undoAction });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(
      () => setToast(null),
      toast.undoAction ? 5000 : 3000
    );
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Hydrate IndexedDB on startup
  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      const [loadedPeople, loadedSettings, persisted] = await Promise.all([
        getAllPeople(),
        getSettings(),
        requestPersistentStorage(),
      ]);
      if (cancelled) return;
      setPeople(loadedPeople);
      setSettings(loadedSettings);
      setStoragePersisted(persisted);
      setHydrated(true);
    };
    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  // Apply theme override & document language
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', settings.theme);
    }
    root.lang = settings.language;
  }, [settings.theme, settings.language]);

  const selectedPerson = useMemo(
    () => people.find((p) => p.id === selectedPersonId) ?? null,
    [people, selectedPersonId]
  );

  const handleUpdateSettings = useCallback(async (next: AppSettings) => {
    setSettings(next);
    await saveSettings(next);
  }, []);

  const handleSavePerson = useCallback(
    async (person: Person) => {
      await savePerson(person);
      setPeople((prev) => {
        const exists = prev.some((p) => p.id === person.id);
        const next = exists
          ? prev.map((p) => (p.id === person.id ? person : p))
          : [person, ...prev];
        return next.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      });
      const tr = getTranslations(settings.language);
      showToast(editingPerson ? tr.toasts.recordUpdated : tr.toasts.returnVisitSaved);
    },
    [editingPerson, settings.language, showToast]
  );

  const handleUpdatePerson = useCallback(async (updated: Person) => {
    await savePerson(updated);
    setPeople((prev) =>
      prev
        .map((p) => (p.id === updated.id ? updated : p))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    );
  }, []);

  const handleDeletePerson = useCallback(
    async (id: string) => {
      await deletePerson(id);
      setPeople((prev) => prev.filter((p) => p.id !== id));
      showToast(getTranslations(settings.language).toasts.recordDeleted);
    },
    [settings.language, showToast]
  );

  const handleDeleteBatch = useCallback(
    async (selected: Person[]) => {
      if (selected.length === 0) return;
      const ids = selected.map((p) => p.id);
      const idSet = new Set(ids);
      await deleteManyPeople(ids);
      setPeople((prev) => prev.filter((p) => !idSet.has(p.id)));
      showToast(
        getTranslations(settings.language).toasts.deletedRecords(selected.length),
        () => {
          void (async () => {
            await saveManyPeople(selected);
            setPeople((prev) =>
              [...selected, ...prev].sort((a, b) =>
                b.updatedAt.localeCompare(a.updatedAt)
              )
            );
          })();
        }
      );
    },
    [settings.language, showToast]
  );

  const handleQuickNotHome = useCallback(
    async (person: Person) => {
      const previous = person;
      const now = new Date().toISOString();
      const newVisit: Visit = {
        id: generateId(),
        timestamp: now,
        type: 'not_home',
        notes: '',
        nextTopic: '',
      };
      const updated: Person = {
        ...person,
        visits: [newVisit, ...person.visits],
        updatedAt: now,
      };
      await handleUpdatePerson(updated);
      showToast(getTranslations(settings.language).toasts.loggedNotHome, () => {
        void handleUpdatePerson(previous);
      });
    },
    [handleUpdatePerson, settings.language, showToast]
  );

  const handleShareRecords = useCallback(
    async (records: Person[], scope: ExportScope) => {
      if (records.length === 0) return;
      const outcome = await shareRecordsAsJson(records, scope);
      if (outcome === 'cancelled') return;

      if (scope === 'full') {
        await handleUpdateSettings({
          ...settings,
          lastBackupAt: new Date().toISOString(),
        });
      }

      const tr = getTranslations(settings.language);
      showToast(
        outcome === 'shared'
          ? tr.toasts.sharedRecords(records.length)
          : tr.toasts.downloadedRecords(records.length)
      );
    },
    [handleUpdateSettings, settings, showToast]
  );

  const handleCopyJson = useCallback(
    async (records: Person[], scope: ExportScope) => {
      if (records.length === 0) return;
      const ok = await copyRecordsJsonToClipboard(records, scope);
      const tr = getTranslations(settings.language);
      showToast(
        ok ? tr.toasts.copiedJson(records.length) : tr.toasts.copyFailed
      );
    },
    [settings.language, showToast]
  );

  const handleConfirmImport = useCallback(
    async (incoming: Person[], mode: 'merge' | 'replace') => {
      const tr = getTranslations(settings.language);
      if (mode === 'replace') {
        const sorted = [...incoming].sort((a, b) =>
          b.updatedAt.localeCompare(a.updatedAt)
        );
        await replaceAllPeople(sorted);
        setPeople(sorted);
        showToast(tr.toasts.restoredRecords(sorted.length));
      } else {
        const merged = applySmartMerge(people, incoming);
        await saveManyPeople(merged);
        setPeople(merged);
        showToast(tr.toasts.mergedRecords(incoming.length));
      }
    },
    [people, settings.language, showToast]
  );

  const handleLoadSampleData = useCallback(async () => {
    const base = geo.location ?? { lat: 37.7749, lng: -122.4194 };
    const now = Date.now();
    const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000).toISOString();

    const samples: Person[] = [
      {
        id: generateId(),
        name: 'Maria Gonzalez',
        address: '412 Maple Ave',
        unit: 'Green porch',
        location: {
          lat: Number((base.lat + 0.0012).toFixed(6)),
          lng: Number((base.lng + 0.0009).toFixed(6)),
        },
        description:
          'Very warm and curious. Retired nurse, likes gardening in the front yard.',
        status: 'interested',
        bestTimeToVisit: 'Saturday mornings',
        visits: [
          {
            id: generateId(),
            timestamp: hoursAgo(26),
            type: 'visit',
            notes:
              'Had a great 10-minute chat on the porch about community support and hope for the future.',
            nextTopic: 'Bring the printed overview she asked about',
          },
        ],
        createdAt: hoursAgo(26),
        updatedAt: hoursAgo(26),
      },
      {
        id: generateId(),
        name: 'David Chen',
        address: '438 Maple Ave',
        unit: 'Apt 2B',
        location: {
          lat: Number((base.lat + 0.0017).toFixed(6)),
          lng: Number((base.lng + 0.0014).toFixed(6)),
        },
        description: 'Works from home on Fridays. Asked thoughtful questions.',
        status: 'follow_up',
        bestTimeToVisit: 'Fridays after 4pm',
        visits: [
          {
            id: generateId(),
            timestamp: hoursAgo(4),
            type: 'not_home',
            notes: '',
            nextTopic: '',
          },
          {
            id: generateId(),
            timestamp: hoursAgo(96),
            type: 'visit',
            notes:
              'Brief intro at the door; invited me to stop back next week when he has more time.',
            nextTopic: 'Answer his question about practical daily tips',
          },
        ],
        createdAt: hoursAgo(96),
        updatedAt: hoursAgo(4),
      },
      {
        id: generateId(),
        name: '',
        address: '509 Cedar St',
        unit: 'Blue door',
        location: {
          lat: Number((base.lat + 0.0028).toFixed(6)),
          lng: Number((base.lng - 0.0015).toFixed(6)),
        },
        description:
          'Young couple with a golden retriever. Didn’t catch their names yet.',
        status: 'interested',
        bestTimeToVisit: 'Sunday afternoons',
        visits: [
          {
            id: generateId(),
            timestamp: hoursAgo(50),
            type: 'visit',
            notes:
              'Showed strong interest in our topic and asked if we visit the neighborhood regularly.',
            nextTopic: 'Introduce myself again and ask their names',
          },
        ],
        createdAt: hoursAgo(50),
        updatedAt: hoursAgo(50),
      },
      {
        id: generateId(),
        name: 'Robert & Linda',
        address: '615 Birch Ln',
        unit: '',
        location: {
          lat: Number((base.lat - 0.0041).toFixed(6)),
          lng: Number((base.lng + 0.0022).toFixed(6)),
        },
        description: 'Brick house on the corner. Usually home on weekday evenings.',
        status: 'follow_up',
        bestTimeToVisit: 'Tue/Thu evenings',
        visits: [
          {
            id: generateId(),
            timestamp: hoursAgo(140),
            type: 'visit',
            notes:
              'Linda appreciated our conversation and wanted Robert to hear it too.',
            nextTopic: 'Share follow-up notes with both of them',
          },
        ],
        createdAt: hoursAgo(140),
        updatedAt: hoursAgo(140),
      },
      {
        id: generateId(),
        name: 'Sam Patel',
        address: '420 Maple Ave',
        unit: '',
        location: {
          lat: Number((base.lat + 0.0014).toFixed(6)),
          lng: Number((base.lng + 0.0011).toFixed(6)),
        },
        description: 'Friendly neighbor next to Maria. Short talk while getting mail.',
        status: 'not_home',
        bestTimeToVisit: 'Weekends',
        visits: [
          {
            id: generateId(),
            timestamp: hoursAgo(72),
            type: 'visit',
            notes: 'Took info card and said to check back over the weekend.',
            nextTopic: 'See if he had a chance to read the card',
          },
        ],
        createdAt: hoursAgo(72),
        updatedAt: hoursAgo(72),
      },
    ];

    await saveManyPeople(samples);
    setPeople(samples);
    showToast(getTranslations(settings.language).toasts.loadedSample);
    setActiveTab('map');
  }, [geo.location, settings.language, showToast]);

  return (
    <div className="app-shell">
      <main className="app-main">
        {!hydrated ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)',
              fontWeight: 600,
            }}
          >
            {t.common.loading}
          </div>
        ) : (
          <>
            {activeTab === 'people' && (
              <PeopleView
                people={people}
                currentUserLocation={geo.location}
                units={settings.units}
                language={settings.language}
                onRequestLocation={geo.requestOnce}
                onSelectPerson={(p) => setSelectedPersonId(p.id)}
                onAddPerson={() => {
                  setEditingPerson(null);
                  setShowAddModal(true);
                }}
                onShareBatch={(batch) => void handleShareRecords(batch, 'batch')}
                onCopyBatchJson={(batch) => void handleCopyJson(batch, 'batch')}
                onDeleteBatch={handleDeleteBatch}
                onSelectionModeChange={setIsSelectingPeople}
              />
            )}

            {activeTab === 'map' && (
              <MapView
                people={people}
                currentUserLocation={geo.location}
                accuracyMeters={geo.accuracy}
                locationError={geo.error}
                units={settings.units}
                language={settings.language}
                focusPersonId={focusMapPersonId}
                onClearFocusPerson={() => setFocusMapPersonId(null)}
                onRequestLocation={geo.requestOnce}
                onSelectPerson={(p) => setSelectedPersonId(p.id)}
                onAddPerson={() => {
                  setEditingPerson(null);
                  setShowAddModal(true);
                }}
              />
            )}

            {activeTab === 'data' && (
              <DataSettingsView
                people={people}
                settings={settings}
                storagePersisted={storagePersisted}
                onUpdateSettings={(next) => void handleUpdateSettings(next)}
                onBackupFullDatabase={() => void handleShareRecords(people, 'full')}
                onCopyFullDatabaseJson={() => void handleCopyJson(people, 'full')}
                onOpenImport={() => setShowImportModal(true)}
                onLoadSampleData={() => void handleLoadSampleData()}
              />
            )}
          </>
        )}
      </main>

      {/* Quick + Add Floating Button */}
      {activeTab !== 'map' && !(activeTab === 'people' && isSelectingPeople) && (
        <button
          type="button"
          className="fab"
          onClick={() => {
            setEditingPerson(null);
            setShowAddModal(true);
          }}
          aria-label={t.tabs.addAriaLabel}
        >
          <Plus size={20} strokeWidth={2.5} />
          {t.tabs.addButton}
        </button>
      )}

      {/* Bottom Tab Bar */}
      <nav className="tab-bar" aria-label={t.tabs.primaryNav}>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'people' ? 'active' : ''}`}
          onClick={() => setActiveTab('people')}
        >
          <Users size={22} />
          <span>{t.tabs.people}</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'map' ? 'active' : ''}`}
          onClick={() => setActiveTab('map')}
        >
          <MapIcon size={22} />
          <span>{t.tabs.map}</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'data' ? 'active' : ''}`}
          onClick={() => setActiveTab('data')}
        >
          <Database size={22} />
          <span>{t.tabs.data}</span>
        </button>
      </nav>

      {/* Add / Edit Person Modal */}
      {showAddModal && (
        <PersonFormModal
          existingPerson={editingPerson}
          currentUserLocation={geo.location}
          language={settings.language}
          requestUserLocation={geo.requestOnce}
          onSave={handleSavePerson}
          onClose={() => {
            setShowAddModal(false);
            setEditingPerson(null);
          }}
        />
      )}

      {/* Person Detail & Visit History Sheet */}
      {selectedPerson && (
        <PersonDetailSheet
          person={selectedPerson}
          currentUserLocation={geo.location}
          units={settings.units}
          language={settings.language}
          onUpdatePerson={handleUpdatePerson}
          onDeletePerson={handleDeletePerson}
          onEditPerson={(person) => {
            setEditingPerson(person);
            setShowAddModal(true);
          }}
          onSharePerson={(person) => void handleShareRecords([person], 'single')}
          onCopyPersonJson={(person) => void handleCopyJson([person], 'single')}
          onShowOnMap={(person) => {
            setSelectedPersonId(null);
            setFocusMapPersonId(person.id);
            setActiveTab('map');
          }}
          onQuickNotHome={(person) => void handleQuickNotHome(person)}
          onClose={() => setSelectedPersonId(null)}
        />
      )}

      {/* Import JSON Preview Modal */}
      {showImportModal && (
        <ImportModal
          existingPeople={people}
          language={settings.language}
          onConfirmImport={handleConfirmImport}
          onClose={() => setShowImportModal(false)}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span>{toast.message}</span>
          {toast.undoAction && (
            <button
              type="button"
              className="toast-action"
              onClick={() => {
                toast.undoAction?.();
                setToast(null);
              }}
            >
              {t.common.undo}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
