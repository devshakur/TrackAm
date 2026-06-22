import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Dimensions, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { useAuth } from '@/features/auth/context/auth-context';
import { DeviceBottomSheet } from '@/features/home/components/device-bottom-sheet';
import { TrackerMap, type TrackerMapHandle } from '@/features/home/components/tracker-map';
import { useUserLocation } from '@/features/home/hooks/use-user-location';

const INITIAL_SHEET_HEIGHT = Math.round(Dimensions.get('window').height * 0.45);

export default function HomeScreen() {
  const { isAuthenticated } = useAuth();
  const mapRef = useRef<TrackerMapHandle>(null);
  const [sheetHeight, setSheetHeight] = useState(INITIAL_SHEET_HEIGHT);
  const { location, permissionGranted, isLoading, refresh } = useUserLocation(isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated || isLoading) return;

    if (permissionGranted && location) {
      mapRef.current?.centerOnUser();
      return;
    }

    mapRef.current?.centerOnDevice();
  }, [isAuthenticated, isLoading, permissionGranted, location]);

  const handleRefresh = useCallback(async () => {
    const updatedLocation = await refresh();

    if (updatedLocation) {
      mapRef.current?.centerOnUser();
      return;
    }

    mapRef.current?.centerOnDevice();
  }, [refresh]);

  const handleSheetHeightChange = useCallback((height: number) => {
    setSheetHeight(height);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <TrackerMap
        ref={mapRef}
        bottomPadding={sheetHeight}
        userLocation={location}
        permissionGranted={permissionGranted}
      />
      {isLoading ? (
        <View pointerEvents="none" style={styles.loadingOverlay}>
          <ActivityIndicator size="large" />
        </View>
      ) : null}
      <DeviceBottomSheet onRefresh={handleRefresh} onHeightChange={handleSheetHeightChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#DDE4EA',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
});
