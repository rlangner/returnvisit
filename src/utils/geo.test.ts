import { describe, expect, it } from 'vitest';
import {
  buildAppleMapsUrl,
  formatDistance,
  haversineMeters,
  parseCoordinatesInput,
} from './geo';

describe('geo utilities', () => {
  it('computes haversine distance accurately', () => {
    const a = { lat: 37.7749, lng: -122.4194 };
    const b = { lat: 37.7849, lng: -122.4194 };
    const meters = haversineMeters(a, b);
    // ~1.11 km per 0.01 degree of latitude
    expect(meters).toBeGreaterThan(1080);
    expect(meters).toBeLessThan(1140);
  });

  it('formats imperial and metric distances cleanly', () => {
    expect(formatDistance(100, 'imperial')).toBe('328 ft');
    expect(formatDistance(1609.344, 'imperial')).toBe('1.0 mi');
    expect(formatDistance(250, 'metric')).toBe('250 m');
    expect(formatDistance(2400, 'metric')).toBe('2.4 km');
  });

  it('parses flexible manual GPS inputs and rejects invalid ones', () => {
    expect(parseCoordinatesInput('37.7749, -122.4194')).toEqual({
      lat: 37.7749,
      lng: -122.4194,
    });
    expect(parseCoordinatesInput('(40.7128 -74.0060)')).toEqual({
      lat: 40.7128,
      lng: -74.006,
    });
    expect(parseCoordinatesInput('95, 10')).toBeNull();
    expect(parseCoordinatesInput('not coords')).toBeNull();
  });

  it('builds Apple Maps directions URLs for GPS or address fallback', () => {
    expect(
      buildAppleMapsUrl({ lat: 37.7749, lng: -122.4194 }, '123 Main St')
    ).toContain('daddr=37.7749,-122.4194');
    expect(buildAppleMapsUrl(null, '123 Main St')).toBe(
      'https://maps.apple.com/?daddr=123%20Main%20St'
    );
  });
});
