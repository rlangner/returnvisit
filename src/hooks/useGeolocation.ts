import { useCallback, useEffect, useRef, useState } from 'react';
import type { GeoPoint } from '../types/models';

export interface GeolocationState {
  location: GeoPoint | null;
  accuracy: number | null;
  loading: boolean;
  error: string | null;
  supported: boolean;
  requestOnce: () => Promise<GeoPoint | null>;
}

export function useGeolocation(watchActive: boolean): GeolocationState {
  const supported =
    typeof navigator !== 'undefined' && 'geolocation' in navigator;

  const [location, setLocation] = useState<GeoPoint | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const handlePosition = useCallback((pos: GeolocationPosition) => {
    setLocation({
      lat: Number(pos.coords.latitude.toFixed(6)),
      lng: Number(pos.coords.longitude.toFixed(6)),
    });
    setAccuracy(Math.round(pos.coords.accuracy));
    setError(null);
    setLoading(false);
  }, []);

  const handleError = useCallback((err: GeolocationPositionError) => {
    let msg = 'Could not get your location.';
    if (err.code === err.PERMISSION_DENIED) {
      msg = 'Location access was denied. Enable Location Services for Safari in iPhone Settings.';
    } else if (err.code === err.POSITION_UNAVAILABLE) {
      msg = 'Current GPS location is unavailable right now.';
    } else if (err.code === err.TIMEOUT) {
      msg = 'Location lookup timed out. Try again outdoors or enter the address manually.';
    }
    setError(msg);
    setLoading(false);
  }, []);

  const requestOnce = useCallback((): Promise<GeoPoint | null> => {
    if (!supported) {
      setError('Geolocation is not supported on this device.');
      return Promise.resolve(null);
    }
    setLoading(true);
    setError(null);
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const pt: GeoPoint = {
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6)),
          };
          handlePosition(pos);
          resolve(pt);
        },
        (err) => {
          handleError(err);
          resolve(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 12000,
          maximumAge: 15000,
        }
      );
    });
  }, [supported, handlePosition, handleError]);

  useEffect(() => {
    if (!supported || !watchActive) {
      if (watchIdRef.current !== null && supported) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }

    setLoading(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      handlePosition,
      handleError,
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
      }
    );

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [supported, watchActive, handlePosition, handleError]);

  return { location, accuracy, loading, error, supported, requestOnce };
}
