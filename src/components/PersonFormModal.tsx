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
  type GeoPoint,
  type Person,
  type PersonStatus,
} from '../types/models';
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
  requestUserLocation: () => Promise<GeoPoint | null>;
  onSave: (person: Person) => Promise<void> | void;
  onClose: () => void;
}

const STATUSES: PersonStatus[] = ['interested', 'follow_up', 'not_home', 'archived'];

export function PersonFormModal({
  existingPerson,
  currentUserLocation,
  requestUserLocation,
  onSave,
  onClose,
}: PersonFormModalProps) {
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

  // Initial visit (Visit #1) fields when creating a new person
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

  // Automatically grab current GPS + street address when adding a new person
  useEffect(() => {
    if (isEditing) return;
    let cancelled = false;

    const autoDetect = async () => {
      setIsLocating(true);
      setGpsStatus('Detecting current GPS location…');

      const pt = currentUserLocation ?? (await requestUserLocation());
      if (cancelled) return;

      if (!pt) {
        setIsLocating(false);
        setGpsStatus('GPS unavailable — type an address or enter coordinates manually.');
        return;
      }

      setLocation(pt);
      setCoordsInput(formatCoordinates(pt));
      setShowMiniMap(true);
      setGpsStatus('GPS locked. Looking up street address…');

      const resolved = await reverseGeocode(pt.lat, pt.lng);
      if (cancelled) return;

      setIsLocating(false);
      if (resolved && !addressEditedByUserRef.current) {
        setAddress(resolved);
        setGpsStatus('Address filled from GPS. Edit house # or drag pin if needed.');
      } else if (!resolved) {
        setGpsStatus(
          'GPS saved. Address lookup unavailable (offline or no street match) — type address if known.'
        );
      } else {
        setGpsStatus('GPS locked.');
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
    setGpsStatus('Getting fresh GPS fix…');
    const pt = await requestUserLocation();
    if (!pt) {
      setIsLocating(false);
      setGpsStatus('Could not read GPS. Check Location Services or enter manually.');
      return;
    }
    setLocation(pt);
    setCoordsInput(formatCoordinates(pt));
    setShowMiniMap(true);
    setGpsStatus('GPS updated. Looking up street address…');
    const resolved = await reverseGeocode(pt.lat, pt.lng);
    setIsLocating(false);
    if (resolved) {
      setAddress(resolved);
      setGpsStatus('Address updated from current GPS.');
    } else {
      setGpsStatus('GPS coordinates updated (offline or no street match).');
    }
  };

  const handleLookupAddress = async () => {
    if (!address.trim()) {
      setFormError('Enter a street address to look up on the map.');
      return;
    }
    setFormError(null);
    setIsLookingUpAddress(true);
    setGeocodeMatches([]);
    try {
      const results = await forwardGeocode(address);
      if (results.length === 0) {
        setGpsStatus('No map matches found for that address. Try adding city/state or drop a pin.');
      } else if (results.length === 1) {
        const hit = results[0];
        const pt = { lat: hit.lat, lng: hit.lng };
        setLocation(pt);
        setCoordsInput(formatCoordinates(pt));
        setShowMiniMap(true);
        setGpsStatus(`Map pin placed at: ${hit.shortAddress}`);
      } else {
        setGeocodeMatches(results);
        setGpsStatus('Select the matching address below to place the map pin:');
      }
    } catch (err) {
      setGpsStatus(
        err instanceof Error ? err.message : 'Address lookup failed.'
      );
    } finally {
      setIsLookingUpAddress(false);
    }
  };

  const handleApplyManualCoords = () => {
    setFormError(null);
    if (!coordsInput.trim()) {
      setLocation(null);
      setGpsStatus('GPS coordinates cleared.');
      return;
    }
    const parsed = parseCoordinatesInput(coordsInput);
    if (!parsed) {
      setFormError('Invalid GPS coordinates. Use format like: 37.7749, -122.4194');
      return;
    }
    setLocation(parsed);
    setCoordsInput(formatCoordinates(parsed));
    setShowMiniMap(true);
    setGpsStatus('Manual GPS coordinates applied.');
  };

  const handleReverseFromPin = async () => {
    if (!location) return;
    setIsLocating(true);
    const resolved = await reverseGeocode(location.lat, location.lng);
    setIsLocating(false);
    if (resolved) {
      setAddress(resolved);
      setGpsStatus('Address refreshed from pin location.');
    } else {
      setGpsStatus('Could not look up address for this pin (offline or no street match).');
    }
  };

  const handlePinChange = (pt: GeoPoint) => {
    setLocation(pt);
    setCoordsInput(formatCoordinates(pt));
    setGpsStatus('Pin adjusted. Tap "Refresh Address" if you want to update the street address.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // If user typed coordinates without clicking Apply, parse them now
    let finalLocation = location;
    if (coordsInput.trim() && coordsInput.trim() !== formatCoordinates(location)) {
      const parsed = parseCoordinatesInput(coordsInput);
      if (!parsed) {
        setFormError('Invalid GPS coordinates. Use format like: 37.7749, -122.4194');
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
      setFormError('Add at least a name, address, GPS location, or note.');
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
        aria-label={isEditing ? 'Edit Person' : 'Add Person'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <h2 className="sheet-title">{isEditing ? 'Edit Record' : 'New Return Visit'}</h2>
          <button
            type="button"
            className="btn btn-icon"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form id="person-form" className="sheet-body" onSubmit={handleSubmit}>
          {formError && <div className="error-banner">{formError}</div>}

          {/* Location & Address */}
          <div className="form-section">
            <div className="form-section-title">
              <span>Location &amp; Address</span>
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
                Use GPS
              </button>
            </div>

            {gpsStatus && <p className="helper-text">{gpsStatus}</p>}

            <div className="field">
              <label htmlFor="rv-address">Street Address</label>
              <div className="input-with-btn">
                <input
                  id="rv-address"
                  className="input"
                  type="text"
                  placeholder="123 Oak St, Springfield"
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
                  title="Find address on map"
                >
                  {isLookingUpAddress ? (
                    <Loader2 size={15} />
                  ) : (
                    <Search size={15} />
                  )}
                  Pin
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
                      setGpsStatus('Map pin updated from selected address.');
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
                <label htmlFor="rv-unit">Apt / Unit / Door</label>
                <input
                  id="rv-unit"
                  className="input"
                  type="text"
                  placeholder="Apt 2B, Blue door"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="rv-coords">GPS (Lat, Lng)</label>
                <div className="input-with-btn">
                  <input
                    id="rv-coords"
                    className="input"
                    type="text"
                    inputMode="decimal"
                    placeholder="37.7749, -122.4194"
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
                {showMiniMap ? 'Hide Map Pin Picker' : 'Adjust Pin on Map'}
              </button>
              {location && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={handleReverseFromPin}
                  disabled={isLocating}
                >
                  Refresh Address from Pin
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
                <p className="helper-text">
                  Tap the map or drag the blue pin to mark the exact house.
                </p>
              </>
            )}
          </div>

          {/* Person Details */}
          <div className="form-section">
            <h3 className="form-section-title">Person Details</h3>

            <div className="field">
              <label htmlFor="rv-name">Name (optional)</label>
              <input
                id="rv-name"
                className="input"
                type="text"
                placeholder="Leave blank if they didn't share their name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="field">
              <label>Status</label>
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
                    {STATUS_META[s].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label htmlFor="rv-description">About Person / House</label>
              <textarea
                id="rv-description"
                className="textarea"
                placeholder="Helpful details to remember them (e.g., friendly retired teacher, red porch, has two dogs)…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="rv-best-time">Best Time to Visit</label>
              <input
                id="rv-best-time"
                className="input"
                type="text"
                placeholder="e.g., Saturday mornings, weekdays after 5pm"
                value={bestTimeToVisit}
                onChange={(e) => setBestTimeToVisit(e.target.value)}
              />
            </div>
          </div>

          {/* Initial Visit #1 when creating */}
          {!isEditing && (
            <div className="form-section">
              <h3 className="form-section-title">Visit #1 (Logged Automatically)</h3>

              <div className="field">
                <label htmlFor="rv-visit-time">Date &amp; Time</label>
                <input
                  id="rv-visit-time"
                  className="input"
                  type="datetime-local"
                  value={visitDateTime}
                  onChange={(e) => setVisitDateTime(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="rv-visit-notes">What We Discussed</label>
                <textarea
                  id="rv-visit-notes"
                  className="textarea"
                  placeholder="Key points from your conversation…"
                  value={initialNotes}
                  onChange={(e) => setInitialNotes(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="rv-next-topic">Next Topic / Follow-up Question</label>
                <input
                  id="rv-next-topic"
                  className="input"
                  type="text"
                  placeholder="What to bring up on the next visit"
                  value={initialNextTopic}
                  onChange={(e) => setInitialNextTopic(e.target.value)}
                />
              </div>
            </div>
          )}
        </form>

        <div className="sheet-footer">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="person-form"
            className="btn btn-primary"
            style={{ flex: 1 }}
            disabled={saving}
          >
            {saving ? 'Saving…' : isEditing ? 'Save Changes' : 'Save Return Visit'}
          </button>
        </div>
      </div>
    </div>
  );
}
