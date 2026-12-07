import { useState } from 'react';
import {
  CalendarClock,
  Clock,
  Copy,
  DoorClosed,
  Edit3,
  MapPin,
  Navigation,
  Plus,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import {
  STATUS_META,
  type AppLanguage,
  type GeoPoint,
  type Person,
  type PersonStatus,
  type Visit,
  type VisitType,
} from '../types/models';
import { getTranslations } from '../i18n/translations';
import {
  formatDateTime,
  fromLocalDateTimeInputValue,
  generateId,
  getFullAddress,
  getPersonDisplayName,
  toLocalDateTimeInputValue,
} from '../utils/format';
import {
  buildAppleMapsUrl,
  formatCoordinates,
  formatDistance,
  haversineMeters,
} from '../utils/geo';

interface PersonDetailSheetProps {
  person: Person;
  currentUserLocation: GeoPoint | null;
  units: 'imperial' | 'metric';
  language: AppLanguage;
  onUpdatePerson: (updated: Person) => Promise<void> | void;
  onDeletePerson: (id: string) => Promise<void> | void;
  onEditPerson: (person: Person) => void;
  onSharePerson: (person: Person) => void;
  onCopyPersonJson: (person: Person) => void;
  onShowOnMap?: (person: Person) => void;
  onQuickNotHome: (person: Person) => void;
  onClose: () => void;
}

const STATUSES: PersonStatus[] = ['interested', 'follow_up', 'not_home', 'archived'];

export function PersonDetailSheet({
  person,
  currentUserLocation,
  units,
  language,
  onUpdatePerson,
  onDeletePerson,
  onEditPerson,
  onSharePerson,
  onCopyPersonJson,
  onShowOnMap,
  onQuickNotHome,
  onClose,
}: PersonDetailSheetProps) {
  const t = getTranslations(language);

  const [showVisitForm, setShowVisitForm] = useState(false);
  const [editingVisitId, setEditingVisitId] = useState<string | null>(null);
  const [visitDateTime, setVisitDateTime] = useState(() =>
    toLocalDateTimeInputValue(new Date())
  );
  const [visitType, setVisitType] = useState<VisitType>('visit');
  const [visitNotes, setVisitNotes] = useState('');
  const [visitNextTopic, setVisitNextTopic] = useState('');
  const [visitNextStatus, setVisitNextStatus] = useState<PersonStatus>(person.status);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const distanceMeters =
    currentUserLocation && person.location
      ? haversineMeters(currentUserLocation, person.location)
      : null;

  const statusMeta = STATUS_META[person.status];

  const openNewVisitForm = () => {
    setEditingVisitId(null);
    setVisitDateTime(toLocalDateTimeInputValue(new Date()));
    setVisitType('visit');
    setVisitNotes('');
    setVisitNextTopic('');
    setVisitNextStatus(person.status === 'not_home' ? 'follow_up' : person.status);
    setShowVisitForm(true);
  };

  const openEditVisitForm = (visit: Visit) => {
    setEditingVisitId(visit.id);
    setVisitDateTime(toLocalDateTimeInputValue(new Date(visit.timestamp)));
    setVisitType(visit.type);
    setVisitNotes(visit.notes);
    setVisitNextTopic(visit.nextTopic);
    setVisitNextStatus(person.status);
    setShowVisitForm(true);
  };

  const handleSaveVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    const ts = fromLocalDateTimeInputValue(visitDateTime);

    let updatedVisits: Visit[];
    if (editingVisitId) {
      updatedVisits = person.visits.map((v) =>
        v.id === editingVisitId
          ? {
              ...v,
              timestamp: ts,
              type: visitType,
              notes: visitNotes.trim(),
              nextTopic: visitNextTopic.trim(),
            }
          : v
      );
    } else {
      const newVisit: Visit = {
        id: generateId(),
        timestamp: ts,
        type: visitType,
        notes: visitNotes.trim(),
        nextTopic: visitNextTopic.trim(),
      };
      updatedVisits = [newVisit, ...person.visits];
    }

    updatedVisits.sort((a, b) => b.timestamp.localeCompare(a.timestamp));

    await onUpdatePerson({
      ...person,
      status: editingVisitId ? person.status : visitNextStatus,
      visits: updatedVisits,
      updatedAt: now,
    });

    setShowVisitForm(false);
    setEditingVisitId(null);
  };

  const handleDeleteVisit = async (visitId: string) => {
    const updatedVisits = person.visits.filter((v) => v.id !== visitId);
    await onUpdatePerson({
      ...person,
      visits: updatedVisits,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={getPersonDisplayName(person, language)}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <div style={{ minWidth: 0 }}>
            <h2
              className="sheet-title"
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {getPersonDisplayName(person, language)}
            </h2>
            <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
              <span
                className="status-badge"
                style={{
                  color: statusMeta.color,
                  background: statusMeta.bgLight,
                }}
              >
                {t.status[person.status]}
              </span>
              {distanceMeters !== null && (
                <span className="distance-badge">
                  <Navigation size={11} />
                  {t.detail.away(formatDistance(distanceMeters, units))}
                </span>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn btn-icon"
              onClick={() => onEditPerson(person)}
              aria-label={t.detail.editRecord}
              title={t.detail.editRecord}
            >
              <Edit3 size={17} />
            </button>
            <button
              type="button"
              className="btn btn-icon"
              onClick={onClose}
              aria-label={t.common.close}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="sheet-body">
          {/* Quick Visit Actions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={openNewVisitForm}
            >
              <Plus size={16} />
              {t.detail.logVisit}
            </button>
            <button
              type="button"
              className="btn btn-warning-soft"
              onClick={() => onQuickNotHome(person)}
            >
              <DoorClosed size={16} />
              {t.detail.oneTapNotHome}
            </button>
          </div>

          {/* Visit Entry Form */}
          {showVisitForm && (
            <form className="form-section" onSubmit={handleSaveVisit}>
              <div className="form-section-title">
                <span>
                  {editingVisitId
                    ? t.detail.editVisitTitle
                    : t.detail.logNewVisitTitle}
                </span>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setShowVisitForm(false)}
                >
                  {t.common.cancel}
                </button>
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="visit-dt">{t.detail.dateTime}</label>
                  <input
                    id="visit-dt"
                    className="input"
                    type="datetime-local"
                    value={visitDateTime}
                    onChange={(e) => setVisitDateTime(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="visit-type">{t.detail.visitOutcome}</label>
                  <select
                    id="visit-type"
                    className="select"
                    value={visitType}
                    onChange={(e) => setVisitType(e.target.value as VisitType)}
                  >
                    <option value="visit">{t.detail.outcomeSpoke}</option>
                    <option value="not_home">{t.detail.outcomeNotHome}</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="visit-notes">{t.detail.discussionNotes}</label>
                <textarea
                  id="visit-notes"
                  className="textarea"
                  placeholder={t.detail.discussionPlaceholder}
                  value={visitNotes}
                  onChange={(e) => setVisitNotes(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="field">
                <label htmlFor="visit-next">{t.detail.nextTopic}</label>
                <input
                  id="visit-next"
                  className="input"
                  type="text"
                  placeholder={t.detail.nextTopicPlaceholder}
                  value={visitNextTopic}
                  onChange={(e) => setVisitNextTopic(e.target.value)}
                />
              </div>

              {!editingVisitId && (
                <div className="field">
                  <label htmlFor="visit-status">{t.detail.updateStatus}</label>
                  <select
                    id="visit-status"
                    className="select"
                    value={visitNextStatus}
                    onChange={(e) =>
                      setVisitNextStatus(e.target.value as PersonStatus)
                    }
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {t.status[s]}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-full">
                {editingVisitId ? t.detail.saveVisitChanges : t.detail.saveVisit}
              </button>
            </form>
          )}

          {/* Location & Profile Details */}
          <div className="form-section">
            <h3 className="form-section-title">{t.detail.locationAndProfile}</h3>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <MapPin
                size={16}
                style={{ color: 'var(--accent)', marginTop: 2, flexShrink: 0 }}
              />
              <div>
                <div style={{ fontWeight: 600, fontSize: 14.5 }}>
                  {getFullAddress(person, language)}
                </div>
                {person.location && (
                  <div className="helper-text">
                    GPS: {formatCoordinates(person.location)}
                  </div>
                )}
              </div>
            </div>

            {person.bestTimeToVisit && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock
                  size={15}
                  style={{ color: 'var(--text-muted)', flexShrink: 0 }}
                />
                <span style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  {t.detail.bestTimePrefix}
                  <strong>{person.bestTimeToVisit}</strong>
                </span>
              </div>
            )}

            {person.description && (
              <p className="visit-notes" style={{ color: 'var(--text-secondary)' }}>
                {person.description}
              </p>
            )}

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(person.location || person.address.trim()) && (
                <a
                  href={buildAppleMapsUrl(
                    person.location,
                    getFullAddress(person, language)
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-soft btn-sm"
                >
                  <Navigation size={14} />
                  {t.detail.directions}
                </a>
              )}
              {person.location && onShowOnMap && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onShowOnMap(person)}
                >
                  <MapPin size={14} />
                  {t.detail.viewOnMap}
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onSharePerson(person)}
              >
                <Share2 size={14} />
                {t.detail.shareJson}
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onCopyPersonJson(person)}
              >
                <Copy size={14} />
                {t.detail.copyJson}
              </button>
            </div>
          </div>

          {/* Visit History */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <h3 className="form-section-title" style={{ display: 'flex', gap: 6 }}>
                <CalendarClock size={14} />
                {t.detail.visitHistory(person.visits.length)}
              </h3>
            </div>

            {person.visits.length === 0 ? (
              <div className="card" style={{ textAlign: 'center' }}>
                <p className="helper-text">{t.detail.noVisitsYet}</p>
              </div>
            ) : (
              person.visits.map((visit) => (
                <div key={visit.id} className="visit-item">
                  <div className="visit-item-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span className="visit-time">
                        {formatDateTime(visit.timestamp, language)}
                      </span>
                      <span
                        className="status-badge"
                        style={
                          visit.type === 'not_home'
                            ? {
                                background: STATUS_META.not_home.bgLight,
                                color: STATUS_META.not_home.color,
                              }
                            : {
                                background: STATUS_META.interested.bgLight,
                                color: STATUS_META.interested.color,
                              }
                        }
                      >
                        {visit.type === 'not_home'
                          ? t.detail.notHomeBadge
                          : t.detail.visitBadge}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ minHeight: 28, padding: '0 8px' }}
                        onClick={() => openEditVisitForm(visit)}
                        aria-label={t.detail.editVisitAria}
                      >
                        <Edit3 size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{
                          minHeight: 28,
                          padding: '0 8px',
                          color: 'var(--danger)',
                        }}
                        onClick={() => handleDeleteVisit(visit.id)}
                        aria-label={t.detail.deleteVisitAria}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {visit.notes ? (
                    <p className="visit-notes">{visit.notes}</p>
                  ) : (
                    <p className="helper-text">
                      {visit.type === 'not_home'
                        ? t.detail.stoppedByNoAnswer
                        : t.detail.noDiscussionNotes}
                    </p>
                  )}

                  {visit.nextTopic && (
                    <p className="visit-next-topic">
                      <strong>{t.detail.nextTopicPrefix}</strong> {visit.nextTopic}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Delete Record */}
          <div className="form-section" style={{ marginTop: 4 }}>
            {!confirmDelete ? (
              <button
                type="button"
                className="btn btn-danger-soft btn-full"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 size={15} />
                {t.detail.deletePersonRecord}
              </button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <p className="helper-text" style={{ color: 'var(--danger)' }}>
                  {t.detail.deleteConfirmText(person.visits.length)}
                </p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn"
                    style={{ flex: 1 }}
                    onClick={() => setConfirmDelete(false)}
                  >
                    {t.common.cancel}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    style={{ flex: 1 }}
                    onClick={async () => {
                      await onDeletePerson(person.id);
                      onClose();
                    }}
                  >
                    {t.detail.yesDelete}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
