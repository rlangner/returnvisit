import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppLanguage, GeoPoint } from '../types/models';
import { getTranslations } from '../i18n/translations';

export interface GeolocationState {
  location: GeoPoint | null;
  accuracy: number | null;
  loading: boolean;
  error: string | null;
  supported: boolean;
  requestOnce: () => Promise<GeoPoint | null>;
}

type GeoErrorCode =
  | 'notSupported'
  | 'generic'
  | 'permissionDenied'
  | 'positionUnavailable'
  | 'timeout';

export function useGeolocation(
  watchActive: boolean,
  language: AppLanguage = 'en'
): GeolocationState {
  const supported =
    typeof navigator !== 'undefined' && 'geolocation' in navigator;

  const [location, setLocation] = useState<GeoPoint | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorCode, setErrorCode] = useState<GeoErrorCode | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const handlePosition = useCallback((pos: GeolocationPosition) => {
    setLocation({
      lat: Number(pos.coords.latitude.toFixed(6)),
      lng: Number(pos.coords.longitude.toFixed(6)),
    });
    setAccuracy(Math.round(pos.coords.accuracy));
    setErrorCode(null);
    setLoading(false);
  }, []);

  const handleError = useCallback((err: GeolocationPositionError) => {
    let code: GeoErrorCode = 'generic';
    if (err.code === err.PERMISSION_DENIED) {
      code = 'permissionDenied';
    } else if (err.code === err.POSITION_UNAVAILABLE) {
      code = 'positionUnavailable';
    } else if (err.code === err.TIMEOUT) {
      code = 'timeout';
    }
    setErrorCode(code);
    setLoading(false);
  }, []);

  const requestOnce = useCallback((): Promise<GeoPoint | null> => {
    if (!supported) {
      setErrorCode('notSupported');
      return Promise.resolve(null);
    }
    setLoading(true);
    setErrorCode(null);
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

  const error = errorCode ? getTranslations(language).geoErrors[errorCode] : null;

  return { location, accuracy, loading, error, supported, requestOnce };
}
