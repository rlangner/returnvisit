import type { GeoPoint } from '../types/models';

const EARTH_RADIUS_M = 6371000;

export function haversineMeters(a: GeoPoint, b: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;

  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatDistance(
  meters: number,
  units: 'imperial' | 'metric'
): string {
  if (!Number.isFinite(meters) || meters < 0) return '';
  if (units === 'imperial') {
    const feet = meters * 3.28084;
    if (feet < 1000) {
      return `${Math.round(feet)} ft`;
    }
    const miles = meters / 1609.344;
    return miles < 10 ? `${miles.toFixed(1)} mi` : `${Math.round(miles)} mi`;
  }

  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  const km = meters / 1000;
  return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`;
}

export function isValidLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Parses coordinate pairs in common formats such as:
 * "37.7749, -122.4194", "37.7749 -122.4194", or "(37.7749, -122.4194)"
 */
export function parseCoordinatesInput(raw: string): GeoPoint | null {
  const cleaned = raw.trim().replace(/[()]/g, '');
  if (!cleaned) return null;
  const parts = cleaned.split(/[\s,]+/).filter(Boolean);
  if (parts.length !== 2) return null;

  const lat = Number(parts[0]);
  const lng = Number(parts[1]);
  if (!isValidLatLng(lat, lng)) return null;
  return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
}

export function formatCoordinates(point: GeoPoint | null): string {
  if (!point) return '';
  return `${point.lat.toFixed(6)}, ${point.lng.toFixed(6)}`;
}

export function buildAppleMapsUrl(
  location: GeoPoint | null,
  address: string
): string {
  if (location) {
    const label = address.trim() ? `&q=${encodeURIComponent(address.trim())}` : '';
    return `https://maps.apple.com/?daddr=${location.lat},${location.lng}${label}`;
  }
  return `https://maps.apple.com/?daddr=${encodeURIComponent(address.trim())}`;
}
