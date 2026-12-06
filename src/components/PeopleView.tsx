import { useMemo, useState } from 'react';
import {
  Check,
  CheckSquare,
  Clock,
  Copy,
  MapPin,
  Navigation,
  Search,
  Share2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  STATUS_META,
  type GeoPoint,
  type Person,
  type PersonStatus,
} from '../types/models';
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
  onRequestLocation: () => Promise<GeoPoint | null>;
  onSelectPerson: (person: Person) => void;
  onAddPerson: () => void;
  onShareBatch: (selected: Person[]) => void;
  onCopyBatchJson: (selected: Person[]) => void;
}

const FILTER_OPTIONS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'active', label: 'Active' },
  { value: 'interested', label: 'Interested' },
  { value: 'follow_up', label: 'Follow-up' },
  { value: 'not_home', label: 'Not Home' },
  { value: 'archived', label: 'Archived' },
  { value: 'all', label: 'All' },
];

export function PeopleView({
  people,
  currentUserLocation,
  units,
  onRequestLocation,
  onSelectPerson,
  onAddPerson,
  onShareBatch,
  onCopyBatchJson,
}: PeopleViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('active');
  const [sortMode, setSortMode] = useState<SortMode>('nearest');
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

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
      return getPersonDisplayName(a.person).localeCompare(
        getPersonDisplayName(b.person)
      );
    });

    return withMeta;
  }, [people, search, statusFilter, sortMode, currentUserLocation]);

  const toggleSelect = (id: string) => {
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
            <h1 className="page-title">Return Visits</h1>
            <p className="page-subtitle">
              {people.length} {people.length === 1 ? 'person' : 'people'} saved on
              this device
            </p>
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
              {selectionMode ? 'Done' : 'Select'}
            </button>
          )}
        </div>

        {/* Search */}
        <div className="search-bar">
          <Search size={17} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            type="search"
            placeholder="Search name, address, notes, next topic…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search records"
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
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Status Filter Pills */}
        <div className="filter-row" role="tablist" aria-label="Filter by status">
          {FILTER_OPTIONS.map((opt) => (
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
            Showing {filteredAndSorted.length}{' '}
            {filteredAndSorted.length === 1 ? 'record' : 'records'}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {!currentUserLocation && sortMode === 'nearest' && (
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => void onRequestLocation()}
              >
                <Navigation size={13} />
                Locate Me
              </button>
            )}
            <select
              className="select-inline"
              value={sortMode}
              onChange={(e) => handleSortChange(e.target.value as SortMode)}
              aria-label="Sort records"
            >
              <option value="nearest">Sort: Nearest</option>
              <option value="recent">Sort: Most Recent</option>
              <option value="oldest">Sort: Needs Follow-up (Oldest)</option>
              <option value="name">Sort: Name (A–Z)</option>
            </select>
          </div>
        </div>

        {/* List / Empty State */}
        {people.length === 0 ? (
          <div className="empty-state">
            <UserPlus size={36} style={{ color: 'var(--accent)' }} />
            <h3>No return visits yet</h3>
            <p>
              Tap <strong>+ Add</strong> right after knocking on a door to auto-fill
              their address from GPS, jot down notes, and log your visit time.
            </p>
            <button type="button" className="btn btn-primary" onClick={onAddPerson}>
              <UserPlus size={16} />
              Add First Person
            </button>
          </div>
        ) : filteredAndSorted.length === 0 ? (
          <div className="empty-state">
            <h3>No matching records</h3>
            <p>Try clearing your search or switching the status filter.</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
              }}
            >
              Show All Records
            </button>
          </div>
        ) : (
          <div className="card-stack">
            {filteredAndSorted.map(({ person, distance, latestVisit }) => {
              const statusMeta = STATUS_META[person.status];
              const isSelected = selectedIds.has(person.id);
              const latestNote =
                person.visits[0]?.nextTopic
                  ? `Next: ${person.visits[0].nextTopic}`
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
                      <h3 className="person-name">{getPersonDisplayName(person)}</h3>
                      <span
                        className="status-badge"
                        style={{
                          color: statusMeta.color,
                          background: statusMeta.bgLight,
                        }}
                      >
                        {statusMeta.label}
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
                        {getFullAddress(person)}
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
                        {formatRelativeDate(latestVisit)}
                      </span>
                      <span className="meta-pill">
                        {person.visits.length}{' '}
                        {person.visits.length === 1 ? 'visit' : 'visits'}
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

      {/* Batch Share Floating Bar */}
      {selectionMode && (
        <div className="batch-bar">
          <div style={{ fontSize: 13.5, fontWeight: 700 }}>
            {selectedIds.size} selected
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
                ? 'Clear'
                : 'Select All'}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              disabled={selectedPeople.length === 0}
              onClick={() => onCopyBatchJson(selectedPeople)}
              title="Copy JSON"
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
              Share ({selectedPeople.length})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
