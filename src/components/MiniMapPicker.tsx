import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { GeoPoint } from '../types/models';

interface MiniMapPickerProps {
  location: GeoPoint | null;
  fallbackCenter?: GeoPoint | null;
  onChange: (point: GeoPoint) => void;
}

const DEFAULT_CENTER: GeoPoint = { lat: 39.8283, lng: -98.5795 };

export function MiniMapPicker({
  location,
  fallbackCenter,
  onChange,
}: MiniMapPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const initialCenter = location ?? fallbackCenter ?? DEFAULT_CENTER;
    const initialZoom = location ? 17 : fallbackCenter ? 15 : 4;

    const map = L.map(el, {
      center: [initialCenter.lat, initialCenter.lng],
      zoom: initialZoom,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      onChangeRef.current({
        lat: Number(e.latlng.lat.toFixed(6)),
        lng: Number(e.latlng.lng.toFixed(6)),
      });
    });

    mapRef.current = map;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!location) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      return;
    }

    const pinIcon = L.divIcon({
      className: '',
      html: `<div class="rv-pin" style="background:#0A66C2"><div class="rv-pin-inner"></div></div>`,
      iconSize: [26, 26],
      iconAnchor: [13, 26],
    });

    if (!markerRef.current) {
      const marker = L.marker([location.lat, location.lng], {
        draggable: true,
        icon: pinIcon,
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        onChangeRef.current({
          lat: Number(pos.lat.toFixed(6)),
          lng: Number(pos.lng.toFixed(6)),
        });
      });

      markerRef.current = marker;
    } else {
      markerRef.current.setLatLng([location.lat, location.lng]);
    }

    const currentZoom = map.getZoom();
    map.setView([location.lat, location.lng], currentZoom < 15 ? 17 : currentZoom, {
      animate: true,
    });
  }, [location]);

  return (
    <div className="mini-map-wrap">
      <div ref={containerRef} className="mini-map-container" />
    </div>
  );
}
