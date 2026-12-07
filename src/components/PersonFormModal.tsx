import { useEffect, useRef, useState } from 'react';
import {
  Crosshair,
  Loader2,
  MapPin,
  Search,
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
  fromLocalDateTimeInputValue,
  generateId,
  toLocalDateTimeInputValue,
} from '../utils/format';
import { formatCoordinates, parseCoordinatesInput } from '../utils/geo';
import {
  forwardGeocode,
  reverseGeocode,
  type GeocodeResult,
} from '../services/geocoding';
import { MiniMapPicker } from './MiniMapPicker';

interface PersonFormModalProps {
  existingPerson?: Person | null;
  currentUserLocation: GeoPoint | null;
  language: AppLanguage;
  requestUserLocation: () => Promise<GeoPoint | null>;
  onSave: (person: Person) => Promise<void> | void;
  onClose: () => void;
}

const STATUSES: PersonStatus[] = ['interested', 'follow_up', 'not_home', 'archived'];

export function PersonFormModal({
  existingPerson,
  currentUserLocation,
  language,
  requestUserLocation,
  onSave,
  onClose,
}: PersonFormModalProps) {
  const t = getTranslations(language);
  const isEditing = Boolean(existingPerson);

  const [name, setName] = useState(existingPerson?.name ?? '');
  const [address, setAddress] = useState(existingPerson?.address ?? '');
  const [unit, setUnit] = useState(existingPerson?.unit ?? '');
  const [location, setLocation] = useState<GeoPoint | null>(
    existingPerson?.location ?? null
  );
  const [coordsInput, setCoordsInput] = useState(
    formatCoordinates(existingPerson?.location ?? null)
  );
  const [description, setDescription] = useState(existingPerson?.description ?? '');
  const [status, setStatus] = useState<PersonStatus>(
    existingPerson?.status ?? 'interested'
  );
  const [bestTimeToVisit, setBestTimeToVisit] = useState(
    existingPerson?.bestTimeToVisit ?? ''
  );

  const [visitDateTime, setVisitDateTime] = useState(() =>
    toLocalDateTimeInputValue(new Date())
  );
  const [initialNotes, setInitialNotes] = useState('');
  const [initialNextTopic, setInitialNextTopic] = useState('');

  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [isLookingUpAddress, setIsLookingUpAddress] = useState(false);
  const [geocodeMatches, setGeocodeMatches] = useState<GeocodeResult[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [showMiniMap, setShowMiniMap] = useState<boolean>(
    Boolean(existingPerson?.location)
  );
  const [saving, setSaving] = useState(false);

  const addressEditedByUserRef = useRef(false);

  useEffect(() => {
    if (isEditing) return;
    let cancelled = false;

    const autoDetect = async () => {
      setIsLocating(true);
      setGpsStatus(t.form.detectingGps);

      const pt = currentUserLocation ?? (await requestUserLocation());
      if (cancelled) return;

      if (!pt) {
        setIsLocating(false);
        setGpsStatus(t.form.gpsUnavailable);
        return;
      }

      setLocation(pt);
      setCoordsInput(formatCoordinates(pt));
      setShowMiniMap(true);
      setGpsStatus(t.form.gpsLockedLookup);

      const resolved = await reverseGeocode(pt.lat, pt.lng);
      if (cancelled) return;

      setIsLocating(false);
      if (resolved && !addressEditedByUserRef.current) {
        setAddress(resolved);
        setGpsStatus(t.form.addressFilledFromGps);
      } else if (!resolved) {
        setGpsStatus(t.form.gpsSavedNoAddress);
      } else {
        setGpsStatus(t.form.gpsLocked);
      }
    };

    void autoDetect();
    return () => {
      cancelled = true;
    };
    // Run only once on open when creating a new record
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditing]);

  const handleUseCurrentGps = async () => {
    setFormError(null);
    setGeocodeMatches([]);
    setIsLocating(true);
    setGpsStatus(t.form.gettingFreshGps);
    const pt = await requestUserLocation();
    if (!pt) {
      setIsLocating(false);
      setGpsStatus(t.form.gpsReadFailed);
      return;
    }
    setLocation(pt);
    setCoordsInput(formatCoordinates(pt));
    setShowMiniMap(true);
    setGpsStatus(t.form.gpsUpdatedLookup);
    const resolved = await reverseGeocode(pt.lat, pt.lng);
    setIsLocating(false);
    if (resolved) {
      setAddress(resolved);
      setGpsStatus(t.form.addressUpdatedFromGps);
    } else {
      setGpsStatus(t.form.gpsUpdatedOffline);
    }
  };

  const handleLookupAddress = async () => {
    if (!address.trim()) {
      setFormError(t.form.enterAddressPrompt);
      return;
    }
    setFormError(null);
    setIsLookingUpAddress(true);
    setGeocodeMatches([]);
    try {
      const results = await forwardGeocode(address, language);
      if (results.length === 0) {
        setGpsStatus(t.form.noMapMatches);
      } else if (results.length === 1) {
        const hit = results[0];
        const pt = { lat: hit.lat, lng: hit.lng };
        setLocation(pt);
        setCoordsInput(formatCoordinates(pt));
        setShowMiniMap(true);
        setGpsStatus(t.form.mapPinPlaced(hit.shortAddress));
      } else {
        setGeocodeMatches(results);
        setGpsStatus(t.form.selectMatchingAddress);
      }
    } catch (err) {
      setGpsStatus(
        err instanceof Error ? err.message : t.form.addressLookupFailed
      );
    } finally {
      setIsLookingUpAddress(false);
    }
  };

  const handleApplyManualCoords = () => {
    setFormError(null);
    if (!coordsInput.trim()) {
      setLocation(null);
      setGpsStatus(t.form.gpsCleared);
      return;
    }
    const parsed = parseCoordinatesInput(coordsInput);
    if (!parsed) {
      setFormError(t.form.invalidCoords);
      return;
    }
    setLocation(parsed);
    setCoordsInput(formatCoordinates(parsed));
    setShowMiniMap(true);
    setGpsStatus(t.form.manualCoordsApplied);
  };

  const handleReverseFromPin = async () => {
    if (!location) return;
    setIsLocating(true);
    const resolved = await reverseGeocode(location.lat, location.lng);
    setIsLocating(false);
    if (resolved) {
      setAddress(resolved);
      setGpsStatus(t.form.addressRefreshedFromPin);
    } else {
      setGpsStatus(t.form.pinReverseFailed);
    }
  };

  const handlePinChange = (pt: GeoPoint) => {
    setLocation(pt);
    setCoordsInput(formatCoordinates(pt));
    setGpsStatus(t.form.pinAdjusted);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    let finalLocation = location;
    if (coordsInput.trim() && coordsInput.trim() !== formatCoordinates(location)) {
      const parsed = parseCoordinatesInput(coordsInput);
      if (!parsed) {
        setFormError(t.form.invalidCoords);
        return;
      }
      finalLocation = parsed;
    } else if (!coordsInput.trim()) {
      finalLocation = null;
    }

    if (
      !name.trim() &&
      !address.trim() &&
      !finalLocation &&
      !description.trim()
    ) {
      setFormError(t.form.requireOneField);
      return;
    }

    const now = new Date().toISOString();
    setSaving(true);
    try {
      if (existingPerson) {
        const updated: Person = {
          ...existingPerson,
          name: name.trim(),
          address: address.trim(),
          unit: unit.trim(),
          location: finalLocation,
          description: description.trim(),
          status,
          bestTimeToVisit: bestTimeToVisit.trim(),
          updatedAt: now,
        };
        await onSave(updated);
      } else {
        const visitTimestamp = fromLocalDateTimeInputValue(visitDateTime);
        const firstVisit = {
          id: generateId(),
          timestamp: visitTimestamp,
          type: status === 'not_home' ? ('not_home' as const) : ('visit' as const),
          notes: initialNotes.trim(),
          nextTopic: initialNextTopic.trim(),
        };

        const created: Person = {
          id: generateId(),
          name: name.trim(),
          address: address.trim(),
          unit: unit.trim(),
          location: finalLocation,
          description: description.trim(),
          status,
          bestTimeToVisit: bestTimeToVisit.trim(),
          visits: [firstVisit],
          createdAt: now,
          updatedAt: now,
        };
        await onSave(created);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={isEditing ? t.form.editTitle : t.form.newTitle}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <h2 className="sheet-title">
            {isEditing ? t.form.editTitle : t.form.newTitle}
          </h2>
          <button
            type="button"
            className="btn btn-icon"
            onClick={onClose}
            aria-label={t.common.close}
          >
            <X size={18} />
          </button>
        </div>

        <form id="person-form" className="sheet-body" onSubmit={handleSubmit}>
          {formError && <div className="error-banner">{formError}</div>}

          {/* Location & Address */}
          <div className="form-section">
            <div className="form-section-title">
              <span>{t.form.locationSection}</span>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={handleUseCurrentGps}
                disabled={isLocating}
              >
                {isLocating ? (
                  <Loader2 size={14} className="spin" />
                ) : (
                  <Crosshair size={14} />
                )}
                {t.form.useGps}
              </button>
            </div>

            {gpsStatus && <p className="helper-text">{gpsStatus}</p>}

            <div className="field">
              <label htmlFor="rv-address">{t.form.streetAddress}</label>
              <div className="input-with-btn">
                <input
                  id="rv-address"
                  className="input"
                  type="text"
                  placeholder={t.form.streetAddressPlaceholder}
                  value={address}
                  onChange={(e) => {
                    addressEditedByUserRef.current = true;
                    setAddress(e.target.value);
                  }}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={handleLookupAddress}
                  disabled={isLookingUpAddress || !address.trim()}
                  title={t.form.pinButtonTitle}
                >
                  {isLookingUpAddress ? (
                    <Loader2 size={15} className="spin" />
                  ) : (
                    <Search size={15} />
                  )}
                  {t.form.pinButton}
                </button>
              </div>
            </div>

            {geocodeMatches.length > 0 && (
              <div className="geocode-results">
                {geocodeMatches.map((m, idx) => (
                  <button
                    key={`${m.lat}-${m.lng}-${idx}`}
                    type="button"
                    className="geocode-item"
                    onClick={() => {
                      const pt = { lat: m.lat, lng: m.lng };
                      setAddress(m.shortAddress);
                      setLocation(pt);
                      setCoordsInput(formatCoordinates(pt));
                      setShowMiniMap(true);
                      setGeocodeMatches([]);
                      setGpsStatus(t.form.mapPinPlaced(m.shortAddress));
                    }}
                  >
                    <strong>{m.shortAddress}</strong>
                    <div className="helper-text">{m.displayName}</div>
                  </button>
                ))}
              </div>
            )}

            <div className="field-row">
              <div className="field">
                <label htmlFor="rv-unit">{t.form.aptUnitDoor}</label>
                <input
                  id="rv-unit"
                  className="input"
                  type="text"
                  placeholder={t.form.aptPlaceholder}
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="rv-coords">{t.form.gpsLatLng}</label>
                <div className="input-with-btn">
                  <input
                    id="rv-coords"
                    className="input"
                    type="text"
                    inputMode="decimal"
                    placeholder="40.8101, -73.9265"
                    value={coordsInput}
                    onChange={(e) => setCoordsInput(e.target.value)}
                    onBlur={handleApplyManualCoords}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setShowMiniMap((v) => !v)}
              >
                <MapPin size={14} />
                {showMiniMap ? t.form.hideMapPicker : t.form.adjustPinOnMap}
              </button>
              {location && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={handleReverseFromPin}
                  disabled={isLocating}
                >
                  {t.form.refreshAddressFromPin}
                </button>
              )}
            </div>

            {showMiniMap && (
              <>
                <MiniMapPicker
                  location={location}
                  fallbackCenter={currentUserLocation}
                  onChange={handlePinChange}
                />
                <p className="helper-text">{t.form.miniMapHint}</p>
              </>
            )}
          </div>

          {/* Person Details */}
          <div className="form-section">
            <h3 className="form-section-title">{t.form.personDetailsSection}</h3>

            <div className="field">
              <label htmlFor="rv-name">{t.form.nameOptional}</label>
              <input
                id="rv-name"
                className="input"
                type="text"
                placeholder={t.form.namePlaceholder}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="field">
              <label>{t.form.statusLabel}</label>
              <div className="status-grid">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`status-option ${status === s ? 'active' : ''}`}
                    onClick={() => setStatus(s)}
                  >
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: STATUS_META[s].color,
                      }}
                    />
                    {t.status[s]}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label htmlFor="rv-description">{t.form.aboutLabel}</label>
              <textarea
                id="rv-description"
                className="textarea"
                placeholder={t.form.aboutPlaceholder}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="rv-best-time">{t.form.bestTimeLabel}</label>
              <input
                id="rv-best-time"
                className="input"
                type="text"
                placeholder={t.form.bestTimePlaceholder}
                value={bestTimeToVisit}
                onChange={(e) => setBestTimeToVisit(e.target.value)}
              />
            </div>
          </div>

          {/* Initial Visit #1 when creating */}
          {!isEditing && (
            <div className="form-section">
              <h3 className="form-section-title">{t.form.initialVisitSection}</h3>

              <div className="field">
                <label htmlFor="rv-visit-time">{t.form.dateTimeLabel}</label>
                <input
                  id="rv-visit-time"
                  className="input"
                  type="datetime-local"
                  value={visitDateTime}
                  onChange={(e) => setVisitDateTime(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="rv-visit-notes">{t.form.discussedLabel}</label>
                <textarea
                  id="rv-visit-notes"
                  className="textarea"
                  placeholder={t.form.discussedPlaceholder}
                  value={initialNotes}
                  onChange={(e) => setInitialNotes(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="rv-next-topic">{t.form.nextTopicLabel}</label>
                <input
                  id="rv-next-topic"
                  className="input"
                  type="text"
                  placeholder={t.form.nextTopicPlaceholder}
                  value={initialNextTopic}
                  onChange={(e) => setInitialNextTopic(e.target.value)}
                />
              </div>
            </div>
          )}
        </form>

        <div className="sheet-footer">
          <button type="button" className="btn" onClick={onClose}>
            {t.common.cancel}
          </button>
          <button
            type="submit"
            form="person-form"
            className="btn btn-primary"
            style={{ flex: 1 }}
            disabled={saving}
          >
            {saving
              ? t.common.saving
              : isEditing
              ? t.form.saveChanges
              : t.form.saveReturnVisit}
          </button>
        </div>
      </div>
    </div>
  );
}
