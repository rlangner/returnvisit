import type { AppLanguage } from '../types/models';
import { getTranslations } from '../i18n/translations';

export interface GeocodeResult {
  displayName: string;
  shortAddress: string;
  lat: number;
  lng: number;
}

interface NominatimAddress {
  house_number?: string;
  road?: string;
  pedestrian?: string;
  neighbourhood?: string;
  suburb?: string;
  city?: string;
  town?: string;
  village?: string;
  hamlet?: string;
  state?: string;
  postcode?: string;
}

interface NominatimResponseItem {
  lat: string;
  lon: string;
  display_name?: string;
  address?: NominatimAddress;
}

function formatShortAddress(
  address?: NominatimAddress,
  fallback?: string
): string {
  if (!address) return fallback?.split(',').slice(0, 3).join(',').trim() ?? '';

  const streetParts = [
    address.house_number,
    address.road || address.pedestrian,
  ].filter(Boolean);
  const street = streetParts.join(' ');
  const locality =
    address.city || address.town || address.village || address.hamlet || address.suburb;

  const parts = [street, locality, address.state].filter(Boolean);
  if (parts.length > 0) return parts.join(', ');

  return fallback?.split(',').slice(0, 3).join(',').trim() ?? '';
}

async function fetchWithTimeout(url: string, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
  } finally {
    window.clearTimeout(timer);
  }
}

export async function reverseGeocode(
  lat: number,
  lng: number
): Promise<string | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return null;
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lng)}&addressdetails=1&zoom=18`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return null;
    const data = (await res.json()) as NominatimResponseItem;
    const formatted = formatShortAddress(data.address, data.display_name);
    return formatted || null;
  } catch {
    return null;
  }
}

export async function forwardGeocode(
  query: string,
  language: AppLanguage = 'en'
): Promise<GeocodeResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const geoErrors = getTranslations(language).geoErrors;
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error(geoErrors.offlineGeocode);
  }

  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
    trimmed
  )}&addressdetails=1&limit=5`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) {
    throw new Error(geoErrors.geocodeServiceError);
  }
  const items = (await res.json()) as NominatimResponseItem[];
  return items
    .map((item) => ({
      displayName: item.display_name || trimmed,
      shortAddress: formatShortAddress(item.address, item.display_name) || trimmed,
      lat: Number(Number(item.lat).toFixed(6)),
      lng: Number(Number(item.lon).toFixed(6)),
    }))
    .filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lng));
}
