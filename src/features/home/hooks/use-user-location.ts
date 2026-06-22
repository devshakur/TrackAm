import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';

type UserLocationState = {
  location: Location.LocationObject | null;
  permissionGranted: boolean;
  permissionDenied: boolean;
  isLoading: boolean;
  refresh: () => Promise<Location.LocationObject | null>;
};

export function useUserLocation(enabled: boolean): UserLocationState {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [isLoading, setIsLoading] = useState(enabled);

  const loadLocation = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    const granted = status === Location.PermissionStatus.GRANTED;
    setPermissionGranted(granted);
    setPermissionDenied(status === Location.PermissionStatus.DENIED);

    if (!granted) {
      setLocation(null);
      return null;
    }

    const current = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    setLocation(current);
    return current;
  }, []);

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      setLocation(null);
      setPermissionGranted(false);
      setPermissionDenied(false);
      return;
    }

    setIsLoading(true);
    loadLocation().finally(() => setIsLoading(false));
  }, [enabled, loadLocation]);

  const refresh = useCallback(async () => {
    if (!enabled) {
      return null;
    }

    setIsLoading(true);
    try {
      return await loadLocation();
    } finally {
      setIsLoading(false);
    }
  }, [enabled, loadLocation]);

  return {
    location,
    permissionGranted,
    permissionDenied,
    isLoading,
    refresh,
  };
}
