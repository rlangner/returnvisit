import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckSquare,
  Clock,
  Copy,
  MapPin,
  Navigation,
  Search,
  Share2,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  STATUS_META,
  type AppLanguage,
  type GeoPoint,
  type Person,
  type PersonStatus,
} from '../types/models';
import { getTranslations } from '../i18n/translations';
import {
  formatRelativeDate,
  getFullAddress,
  getLatestVisitTimestamp,
  getPersonDisplayName,
} from '../utils/format';
import { formatDistance, haversineMeters } from '../utils/geo';

type StatusFilter = 'active' | 'all' | PersonStatus;
type SortMode = 'nearest' | 'recent' | 'oldest' | 'name';

interface PeopleViewProps {
  people: Person[];
  currentUserLocation: GeoPoint | null;
  units: 'imperial' | 'metric';
  language: AppLanguage;
  onRequestLocation: () => Promise<GeoPoint | null>;
  onSelectPerson: (person: Person) => void;
  onAddPerson: () => void;
  onShareBatch: (selected: Person[]) => void;
  onCopyBatchJson: (selected: Person[]) => void;
  onDeleteBatch: (selected: Person[]) => Promise<void> | void;
  onSelectionModeChange?: (active: boolean) => void;
}

export function PeopleView({
  people,
  currentUserLocation,
  units,
  language,
  onRequestLocation,
  onSelectPerson,
  onAddPerson,
  onShareBatch,
  onCopyBatchJson,
  onDeleteBatch,
  onSelectionModeChange,
}: PeopleViewProps) {
  const t = getTranslations(language);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('active');
  const [sortMode, setSortMode] = useState<SortMode>('nearest');
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [confirmBatchDelete, setConfirmBatchDelete] = useState(false);

  useEffect(() => {
    onSelectionModeChange?.(selectionMode);
    return () => {
      onSelectionModeChange?.(false);
    };
  }, [selectionMode, onSelectionModeChange]);

  const filterOptions: Array<{ value: StatusFilter; label: string }> = [
    { value: 'active', label: t.filters.active },
    { value: 'interested', label: t.status.interested },
    { value: 'follow_up', label: t.status.follow_up },
    { value: 'not_home', label: t.status.not_home },
    { value: 'archived', label: t.status.archived },
    { value: 'all', label: t.filters.all },
  ];

  const handleSortChange = (nextSort: SortMode) => {
    setSortMode(nextSort);
    if (nextSort === 'nearest' && !currentUserLocation) {
      void onRequestLocation();
    }
  };

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = people.filter((p) => {
      if (statusFilter === 'active' && p.status === 'archived') return false;
      if (
        statusFilter !== 'active' &&
        statusFilter !== 'all' &&
        p.status !== statusFilter
      ) {
        return false;
      }

      if (!q) return true;
      const haystack = [
        p.name,
        p.address,
        p.unit,
        p.description,
        p.bestTimeToVisit,
        ...p.visits.map((v) => `${v.notes} ${v.nextTopic}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    const withMeta = filtered.map((person) => ({
      person,
      distance:
        currentUserLocation && person.location
          ? haversineMeters(currentUserLocation, person.location)
          : null,
      latestVisit: getLatestVisitTimestamp(person) ?? person.updatedAt,
    }));

    withMeta.sort((a, b) => {
      if (sortMode === 'nearest') {
        if (a.distance !== null && b.distance !== null) {
          return a.distance - b.distance;
        }
        if (a.distance !== null) return -1;
        if (b.distance !== null) return 1;
        return b.latestVisit.localeCompare(a.latestVisit);
      }
      if (sortMode === 'recent') {
        return b.latestVisit.localeCompare(a.latestVisit);
      }
      if (sortMode === 'oldest') {
        return a.latestVisit.localeCompare(b.latestVisit);
      }
      return getPersonDisplayName(a.person, language).localeCompare(
        getPersonDisplayName(b.person, language)
      );
    });

    return withMeta;
  }, [people, search, statusFilter, sortMode, currentUserLocation, language]);

  const toggleSelect = (id: string) => {
    setConfirmBatchDelete(false);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const exitSelectionMode = () => {
    setSelectionMode(false);
    setSelectedIds(new Set());
    setConfirmBatchDelete(false);
  };

  const selectedPeople = useMemo(
    () => people.filter((p) => selectedIds.has(p.id)),
    [people, selectedIds]
  );

  return (
    <div className="scroll-view">
      <div className="container-narrow">
        <div className="page-header">
          <div>
            <h1 className="page-title">{t.people.title}</h1>
            <p className="page-subtitle">{t.people.savedOnDevice(people.length)}</p>
          </div>

          {people.length > 0 && (
            <button
              type="button"
              className={`btn btn-sm ${selectionMode ? 'btn-soft' : ''}`}
              onClick={() => {
                if (selectionMode) exitSelectionMode();
                else setSelectionMode(true);
              }}
            >
              <CheckSquare size={15} />
              {selectionMode ? t.common.done : t.common.select}
            </button>
          )}
        </div>

        {/* Search */}
        <div className="search-bar">
          <Search size={17} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            id="rv-search"
            name="search"
            type="search"
            placeholder={t.people.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={t.people.searchAriaLabel}
          />
          {search && (
            <button
              type="button"
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--text-muted)',
                padding: 4,
              }}
              onClick={() => setSearch('')}
              aria-label={t.people.clearSearch}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Status Filter Pills */}
        <div className="filter-row" role="tablist" aria-label={t.filters.filterByStatus}>
          {filterOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={statusFilter === opt.value}
              className={`chip ${statusFilter === opt.value ? 'active' : ''}`}
              onClick={() => setStatusFilter(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Sort & Count Toolbar */}
        <div className="toolbar-row">
          <span className="helper-text">
            {t.people.showingCount(filteredAndSorted.length)}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {!currentUserLocation && sortMode === 'nearest' && (
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => void onRequestLocation()}
              >
                <Navigation size={13} />
                {t.people.locateMe}
              </button>
            )}
            <select
              id="rv-sort"
              name="sort"
              className="select-inline"
              value={sortMode}
              onChange={(e) => handleSortChange(e.target.value as SortMode)}
              aria-label={t.people.sortAriaLabel}
            >
              <option value="nearest">{t.people.sortNearest}</option>
              <option value="recent">{t.people.sortRecent}</option>
              <option value="oldest">{t.people.sortOldest}</option>
              <option value="name">{t.people.sortName}</option>
            </select>
          </div>
        </div>

        {/* List / Empty State */}
        {people.length === 0 ? (
          <div className="empty-state">
            <UserPlus size={36} style={{ color: 'var(--accent)' }} />
            <h3>{t.people.emptyTitle}</h3>
            <p>
              {t.people.emptyBodyPrefix}
              <strong>+ {t.tabs.addButton}</strong>
              {t.people.emptyBodySuffix}
            </p>
            <button type="button" className="btn btn-primary" onClick={onAddPerson}>
              <UserPlus size={16} />
              {t.people.addFirstPerson}
            </button>
          </div>
        ) : filteredAndSorted.length === 0 ? (
          <div className="empty-state">
            <h3>{t.people.noMatchesTitle}</h3>
            <p>{t.people.noMatchesBody}</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
              }}
            >
              {t.people.showAllRecords}
            </button>
          </div>
        ) : (
          <div className="card-stack">
            {filteredAndSorted.map(({ person, distance, latestVisit }) => {
              const statusMeta = STATUS_META[person.status];
              const isSelected = selectedIds.has(person.id);
              const latestNote = person.visits[0]?.nextTopic
                ? `${t.people.nextPrefix}${person.visits[0].nextTopic}`
                : person.visits[0]?.notes || person.description;

              return (
                <button
                  key={person.id}
                  type="button"
                  className={`person-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    if (selectionMode) toggleSelect(person.id);
                    else onSelectPerson(person);
                  }}
                >
                  {selectionMode && (
                    <span
                      className={`checkbox-circle ${isSelected ? 'checked' : ''}`}
                      aria-hidden="true"
                    >
                      {isSelected && <Check size={13} />}
                    </span>
                  )}

                  <div className="person-card-body">
                    <div className="person-card-top">
                      <h3 className="person-name">
                        {getPersonDisplayName(person, language)}
                      </h3>
                      <span
                        className="status-badge"
                        style={{
                          color: statusMeta.color,
                          background: statusMeta.bgLight,
                        }}
                      >
                        {t.status[person.status]}
                      </span>
                    </div>

                    <div className="person-address">
                      <MapPin size={13} style={{ flexShrink: 0 }} />
                      <span
                        style={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {getFullAddress(person, language)}
                      </span>
                    </div>

                    <div className="person-meta-row">
                      {distance !== null && (
                        <span className="distance-badge">
                          <Navigation size={11} />
                          {formatDistance(distance, units)}
                        </span>
                      )}
                      <span className="meta-pill">
                        <Clock size={11} />
                        {formatRelativeDate(latestVisit, language)}
                      </span>
                      <span className="meta-pill">
                        {t.common.visitCount(person.visits.length)}
                      </span>
                    </div>

                    {latestNote && <p className="person-snippet">{latestNote}</p>}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Batch Action Floating Bar */}
      {selectionMode && (
        <div className="batch-bar">
          {confirmBatchDelete && selectedPeople.length > 0 ? (
            <>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--danger)' }}>
                {t.people.confirmDeleteBatch(selectedPeople.length)}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setConfirmBatchDelete(false)}
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={async () => {
                    await onDeleteBatch(selectedPeople);
                    exitSelectionMode();
                  }}
                >
                  <Trash2 size={14} />
                  {t.people.deleteConfirmButton}
                </button>
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                {t.people.selectedCount(selectedIds.size)}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    if (selectedIds.size === filteredAndSorted.length) {
                      setSelectedIds(new Set());
                    } else {
                      setSelectedIds(
                        new Set(filteredAndSorted.map((x) => x.person.id))
                      );
                    }
                  }}
                >
                  {selectedIds.size === filteredAndSorted.length
                    ? t.common.clear
                    : t.common.selectAll}
                </button>
                <button
                  type="button"
                  className="btn btn-danger-soft btn-sm"
                  disabled={selectedPeople.length === 0}
                  onClick={() => setConfirmBatchDelete(true)}
                  aria-label={t.people.deleteSelectedTitle}
                  title={t.people.deleteSelectedTitle}
                >
                  <Trash2 size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={selectedPeople.length === 0}
                  onClick={() => onCopyBatchJson(selectedPeople)}
                  aria-label={t.people.copyJsonTitle}
                  title={t.people.copyJsonTitle}
                >
                  <Copy size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={selectedPeople.length === 0}
                  onClick={() => {
                    onShareBatch(selectedPeople);
                    exitSelectionMode();
                  }}
                >
                  <Share2 size={14} />
                  {t.people.shareCount(selectedPeople.length)}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
