import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet.heat';
import {
  ChevronDown,
  ChevronUp,
  Crosshair,
  Flame,
  Layers,
  MapPin,
  Maximize2,
  Navigation,
  Plus,
} from 'lucide-react';
import {
  STATUS_META,
  type AppLanguage,
  type GeoPoint,
  type Person,
  type PersonStatus,
} from '../types/models';
import { getTranslations } from '../i18n/translations';
import { getFullAddress, getPersonDisplayName } from '../utils/format';
import {
  buildAppleMapsUrl,
  formatDistance,
  haversineMeters,
} from '../utils/geo';

type LayerMode = 'both' | 'pins' | 'heat';
type MapStatusFilter = 'active' | 'all' | PersonStatus;
type DrawerState = 'collapsed' | 'half' | 'expanded';

interface MapViewProps {
  people: Person[];
  currentUserLocation: GeoPoint | null;
  accuracyMeters: number | null;
  locationError: string | null;
  units: 'imperial' | 'metric';
  language: AppLanguage;
  focusPersonId: string | null;
  onClearFocusPerson: () => void;
  onRequestLocation: () => Promise<GeoPoint | null>;
  onSelectPerson: (person: Person) => void;
  onAddPerson: () => void;
}

const DEFAULT_CENTER: [number, number] = [39.8283, -98.5795];

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function MapView({
  people,
  currentUserLocation,
  accuracyMeters,
  locationError,
  units,
  language,
  focusPersonId,
  onClearFocusPerson,
  onRequestLocation,
  onSelectPerson,
  onAddPerson,
}: MapViewProps) {
  const t = getTranslations(language);

  const [layerMode, setLayerMode] = useState<LayerMode>('both');
  const [statusFilter, setStatusFilter] = useState<MapStatusFilter>('active');
  const [drawerState, setDrawerState] = useState<DrawerState>('half');

  const filterOptions: Array<{ value: MapStatusFilter; label: string }> = [
    { value: 'active', label: t.filters.active },
    { value: 'interested', label: t.status.interested },
    { value: 'follow_up', label: t.status.follow_up },
    { value: 'not_home', label: t.status.not_home },
    { value: 'all', label: t.filters.all },
  ];

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const pinsLayerRef = useRef<L.LayerGroup | null>(null);
  const heatLayerRef = useRef<L.HeatLayer | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const hasAutoFittedRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);

  const onSelectPersonRef = useRef(onSelectPerson);
  onSelectPersonRef.current = onSelectPerson;

  const filteredWithGeo = useMemo(() => {
    const filtered = people.filter((p) => {
      if (!p.location) return false;
      if (statusFilter === 'active' && p.status === 'archived') return false;
      if (
        statusFilter !== 'active' &&
        statusFilter !== 'all' &&
        p.status !== statusFilter
      ) {
        return false;
      }
      return true;
    });

    const mapped = filtered.map((person) => ({
      person,
      distance:
        currentUserLocation && person.location
          ? haversineMeters(currentUserLocation, person.location)
          : null,
    }));

    mapped.sort((a, b) => {
      if (a.distance !== null && b.distance !== null) {
        return a.distance - b.distance;
      }
      if (a.distance !== null) return -1;
      if (b.distance !== null) return 1;
      return b.person.updatedAt.localeCompare(a.person.updatedAt);
    });

    return mapped;
  }, [people, statusFilter, currentUserLocation]);

  const unmappedCount = useMemo(
    () => people.filter((p) => !p.location && p.status !== 'archived').length,
    [people]
  );

  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: currentUserLocation
        ? [currentUserLocation.lat, currentUserLocation.lng]
        : DEFAULT_CENTER,
      zoom: currentUserLocation ? 14 : 4,
      zoomControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    pinsLayerRef.current = L.layerGroup().addTo(map);
    userLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const timer = window.setTimeout(() => map.invalidateSize(), 120);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      pinsLayerRef.current = null;
      heatLayerRef.current = null;
      userLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = userLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    if (!currentUserLocation) return;

    if (accuracyMeters && accuracyMeters > 0 && accuracyMeters < 1500) {
      L.circle([currentUserLocation.lat, currentUserLocation.lng], {
        radius: accuracyMeters,
        color: '#007AFF',
        weight: 1,
        fillColor: '#007AFF',
        fillOpacity: 0.1,
        interactive: false,
      }).addTo(layer);
    }

    const userIcon = L.divIcon({
      className: '',
      html: `<div class="user-location-marker"><div class="user-location-pulse"></div><div class="user-location-dot"></div></div>`,
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });

    L.marker([currentUserLocation.lat, currentUserLocation.lng], {
      icon: userIcon,
      zIndexOffset: 1000,
      interactive: false,
    }).addTo(layer);
  }, [currentUserLocation, accuracyMeters]);

  useEffect(() => {
    const map = mapRef.current;
    const pinsLayer = pinsLayerRef.current;
    if (!map || !pinsLayer) return;

    pinsLayer.clearLayers();

    if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current);
      heatLayerRef.current = null;
    }

    if ((layerMode === 'heat' || layerMode === 'both') && filteredWithGeo.length > 0) {
      const heatPoints: L.HeatLatLngTuple[] = filteredWithGeo.map(({ person }) => {
        const baseWeight = person.status === 'interested' ? 0.95 : 0.7;
        const visitBoost = Math.min(0.4, person.visits.length * 0.08);
        return [
          person.location!.lat,
          person.location!.lng,
          Math.min(1.0, baseWeight + visitBoost),
        ];
      });

      heatLayerRef.current = L.heatLayer(heatPoints, {
        radius: 30,
        blur: 22,
        maxZoom: 17,
        minOpacity: 0.35,
        gradient: {
          0.2: '#2563EB',
          0.45: '#06B6D4',
          0.68: '#22C55E',
          0.85: '#F59E0B',
          1.0: '#EF4444',
        },
      }).addTo(map);
    }

    if (layerMode === 'pins' || layerMode === 'both') {
      filteredWithGeo.forEach(({ person, distance }, idx) => {
        const loc = person.location!;
        const isTopNearest = currentUserLocation !== null && idx < 3;
        const statusColor = STATUS_META[person.status].color;

        let icon: L.DivIcon;
        if (isTopNearest) {
          const distLabel =
            distance !== null ? formatDistance(distance, units) : '';
          const shortName = getPersonDisplayName(person, language).slice(0, 14);
          icon = L.divIcon({
            className: '',
            html: `<div class="rv-top-marker">
              <div class="rv-top-badge">#${idx + 1} · ${escapeHtml(distLabel)}</div>
              <div class="rv-top-caret"></div>
            </div>`,
            iconSize: [0, 0],
            iconAnchor: [0, 0],
          });

          const marker = L.marker([loc.lat, loc.lng], {
            icon,
            zIndexOffset: 700 - idx * 50,
            title: `${shortName} (${distLabel})`,
          });
          marker.on('click', () => onSelectPersonRef.current(person));
          marker.addTo(pinsLayer);
        } else {
          icon = L.divIcon({
            className: '',
            html: `<div class="rv-pin" style="background:${statusColor}"><div class="rv-pin-inner"></div></div>`,
            iconSize: [26, 26],
            iconAnchor: [13, 26],
          });

          const marker = L.marker([loc.lat, loc.lng], {
            icon,
            zIndexOffset: 200,
            title: getPersonDisplayName(person, language),
          });
          marker.on('click', () => onSelectPersonRef.current(person));
          marker.addTo(pinsLayer);
        }
      });
    }

    if (!hasAutoFittedRef.current && (filteredWithGeo.length > 0 || currentUserLocation)) {
      hasAutoFittedRef.current = true;
      const pts: [number, number][] = filteredWithGeo.map((item) => [
        item.person.location!.lat,
        item.person.location!.lng,
      ]);
      if (currentUserLocation) {
        pts.push([currentUserLocation.lat, currentUserLocation.lng]);
      }

      if (pts.length === 1) {
        map.setView(pts[0], 15, { animate: false });
      } else if (pts.length > 1) {
        const bounds = L.latLngBounds(pts);
        map.fitBounds(bounds, {
          paddingTopLeft: [32, 110],
          paddingBottomRight: [32, 240],
          maxZoom: 16,
          animate: false,
        });
      }
    }
  }, [filteredWithGeo, layerMode, currentUserLocation, units, language]);

  useEffect(() => {
    if (!focusPersonId || !mapRef.current) return;
    const target = people.find((p) => p.id === focusPersonId);
    if (target?.location) {
      mapRef.current.flyTo([target.location.lat, target.location.lng], 17, {
        duration: 0.65,
      });
      setDrawerState('collapsed');
    }
    onClearFocusPerson();
  }, [focusPersonId, people, onClearFocusPerson]);

  const handleCenterOnMe = async () => {
    const loc = currentUserLocation ?? (await onRequestLocation());
    if (loc && mapRef.current) {
      const closest = filteredWithGeo[0];
      if (closest?.person.location && closest.distance !== null && closest.distance < 8000) {
        const bounds = L.latLngBounds([
          [loc.lat, loc.lng],
          [closest.person.location.lat, closest.person.location.lng],
        ]);
        mapRef.current.fitBounds(bounds, {
          paddingTopLeft: [48, 120],
          paddingBottomRight: [48, 260],
          maxZoom: 16,
          animate: true,
        });
      } else {
        mapRef.current.flyTo([loc.lat, loc.lng], 15, { duration: 0.6 });
      }
    }
  };

  const handleFitAll = () => {
    if (!mapRef.current) return;
    const pts: [number, number][] = filteredWithGeo.map((item) => [
      item.person.location!.lat,
      item.person.location!.lng,
    ]);
    if (currentUserLocation) {
      pts.push([currentUserLocation.lat, currentUserLocation.lng]);
    }
    if (pts.length === 0) return;
    if (pts.length === 1) {
      mapRef.current.flyTo(pts[0], 15, { duration: 0.6 });
      return;
    }
    mapRef.current.fitBounds(L.latLngBounds(pts), {
      paddingTopLeft: [36, 110],
      paddingBottomRight: [36, 220],
      maxZoom: 16,
      animate: true,
    });
  };

  const cycleDrawer = () => {
    setDrawerState((prev) =>
      prev === 'collapsed' ? 'half' : prev === 'half' ? 'expanded' : 'collapsed'
    );
  };

  const handleDrawerTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleDrawerTouchEnd = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const delta = e.changedTouches[0].clientY - touchStartYRef.current;
    touchStartYRef.current = null;
    if (delta < -32) {
      setDrawerState((prev) => (prev === 'collapsed' ? 'half' : 'expanded'));
    } else if (delta > 32) {
      setDrawerState((prev) => (prev === 'expanded' ? 'half' : 'collapsed'));
    }
  };

  const closestSummary =
    currentUserLocation && filteredWithGeo[0]
      ? t.map.closestSummary(
          getPersonDisplayName(filteredWithGeo[0].person, language),
          formatDistance(filteredWithGeo[0].distance ?? 0, units)
        )
      : t.map.pinnedCount(filteredWithGeo.length);

  return (
    <div className="map-view-root">
      <div ref={mapContainerRef} className="map-canvas" />

      {/* Top Controls: Layer Toggle + Status Filter */}
      <div className="map-top-controls" style={{ paddingRight: 54 }}>
        <div className="map-segmented" role="group" aria-label={t.map.layerModeAria}>
          <button
            type="button"
            className={`map-seg-btn ${layerMode === 'pins' ? 'active' : ''}`}
            onClick={() => setLayerMode('pins')}
          >
            <MapPin size={14} />
            {t.map.pins}
          </button>
          <button
            type="button"
            className={`map-seg-btn ${layerMode === 'heat' ? 'active' : ''}`}
            onClick={() => setLayerMode('heat')}
          >
            <Flame size={14} />
            {t.map.heatmap}
          </button>
          <button
            type="button"
            className={`map-seg-btn ${layerMode === 'both' ? 'active' : ''}`}
            onClick={() => setLayerMode('both')}
          >
            <Layers size={14} />
            {t.map.both}
          </button>
        </div>

        <div className="filter-row" style={{ marginBottom: 0 }}>
          {filterOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`chip ${statusFilter === opt.value ? 'active' : ''}`}
              style={{ boxShadow: 'var(--shadow-sm)' }}
              onClick={() => setStatusFilter(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Right Side Map Action Buttons */}
      <div className="map-side-actions">
        <button
          type="button"
          className="map-floating-btn active"
          onClick={onAddPerson}
          aria-label={t.tabs.addAriaLabel}
          title={t.tabs.addAriaLabel}
        >
          <Plus size={22} strokeWidth={2.5} />
        </button>
        <button
          type="button"
          className={`map-floating-btn ${currentUserLocation ? 'active' : ''}`}
          onClick={() => void handleCenterOnMe()}
          aria-label={t.map.centerOnMe}
          title={t.map.centerOnMe}
        >
          <Crosshair size={20} />
        </button>
        <button
          type="button"
          className="map-floating-btn"
          onClick={handleFitAll}
          aria-label={t.map.fitAllPins}
          title={t.map.fitAllPins}
        >
          <Maximize2 size={18} />
        </button>
      </div>

      {/* Swipe-up Nearby Drawer */}
      <section
        className={`nearby-drawer ${drawerState}`}
        aria-label={t.map.nearbyAria}
      >
        <div
          className="drawer-handle-area"
          onClick={cycleDrawer}
          onTouchStart={handleDrawerTouchStart}
          onTouchEnd={handleDrawerTouchEnd}
        >
          <div className="drawer-pill" />
          <div className="drawer-header-row">
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 800 }}>
                {currentUserLocation
                  ? t.map.closestToYou
                  : t.map.mappedReturnVisits}
              </div>
              <div
                className="helper-text"
                style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {closestSummary}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {!currentUserLocation && (
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    void handleCenterOnMe();
                  }}
                >
                  <Navigation size={13} />
                  {t.map.locate}
                </button>
              )}
              {drawerState === 'expanded' ? (
                <ChevronDown size={18} style={{ color: 'var(--text-muted)' }} />
              ) : (
                <ChevronUp size={18} style={{ color: 'var(--text-muted)' }} />
              )}
            </div>
          </div>
        </div>

        <div className="drawer-list">
          {locationError && (
            <div className="error-banner" style={{ fontSize: 12.5 }}>
              {locationError}
            </div>
          )}

          {filteredWithGeo.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '18px 8px' }}>
              <p className="helper-text">
                {t.map.noGeoMatches}
                {unmappedCount > 0 ? t.map.missingGpsParenthetical(unmappedCount) : ''}
              </p>
            </div>
          ) : (
            filteredWithGeo.map(({ person, distance }, idx) => {
              const isTop = currentUserLocation !== null && idx < 3;
              const statusMeta = STATUS_META[person.status];

              return (
                <div
                  key={person.id}
                  className={`nearby-item ${isTop ? 'rank-top' : ''}`}
                >
                  <span
                    className={`rank-circle ${isTop ? 'top' : ''}`}
                    title={
                      isTop
                        ? t.map.topClosestTitle(idx + 1)
                        : t.map.rankTitle(idx + 1)
                    }
                  >
                    {idx + 1}
                  </span>

                  <button
                    type="button"
                    style={{
                      flex: 1,
                      minWidth: 0,
                      border: 'none',
                      background: 'transparent',
                      padding: 0,
                      textAlign: 'left',
                    }}
                    onClick={() => onSelectPerson(person)}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        justifyContent: 'space-between',
                      }}
                    >
                      <strong
                        style={{
                          fontSize: 14.5,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {getPersonDisplayName(person, language)}
                      </strong>
                      {distance !== null && (
                        <span className="distance-badge">
                          {formatDistance(distance, units)}
                        </span>
                      )}
                    </div>
                    <div
                      className="helper-text"
                      style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        marginTop: 2,
                      }}
                    >
                      {getFullAddress(person, language)} ·{' '}
                      <span style={{ color: statusMeta.color, fontWeight: 700 }}>
                        {t.status[person.status]}
                      </span>
                    </div>
                  </button>

                  <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn btn-icon"
                      style={{ width: 34, height: 34 }}
                      aria-label={t.map.panToPin}
                      title={t.map.panToPin}
                      onClick={() => {
                        if (person.location && mapRef.current) {
                          mapRef.current.flyTo(
                            [person.location.lat, person.location.lng],
                            17,
                            { duration: 0.55 }
                          );
                          setDrawerState('collapsed');
                        }
                      }}
                    >
                      <MapPin size={15} />
                    </button>
                    <a
                      href={buildAppleMapsUrl(
                        person.location,
                        getFullAddress(person, language)
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-soft btn-icon"
                      style={{ width: 34, height: 34 }}
                      aria-label={t.map.directionsAppleMaps}
                      title={t.map.directionsAppleMaps}
                    >
                      <Navigation size={15} />
                    </a>
                  </div>
                </div>
              );
            })
          )}

          {unmappedCount > 0 && filteredWithGeo.length > 0 && (
            <p className="helper-text" style={{ textAlign: 'center', paddingTop: 4 }}>
              {t.map.missingGpsFooter(unmappedCount)}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
