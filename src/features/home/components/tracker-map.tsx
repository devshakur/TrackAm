import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, type Region } from 'react-native-maps';
import type * as Location from 'expo-location';

import {
  MOCK_DEVICE,
  MOCK_DEVICE_REGION,
  USER_LOCATION_DELTA,
} from '@/features/home/constants/mock-device';
import { HomeColors } from '@/features/home/constants/home-theme';
import { AppFontFamily } from '@/shared/constants/typography';

export type TrackerMapHandle = {
  centerOnUser: () => void;
  centerOnDevice: () => void;
};

type TrackerMapProps = {
  style?: StyleProp<ViewStyle>;
  userLocation: Location.LocationObject | null;
  permissionGranted: boolean;
  bottomPadding?: number;
};

export const TrackerMap = forwardRef<TrackerMapHandle, TrackerMapProps>(function TrackerMap(
  { style, userLocation, permissionGranted, bottomPadding = 0 },
  ref,
) {
  const mapRef = useRef<MapView>(null);
  const { width, height } = useWindowDimensions();
  const [isReady, setIsReady] = useState(false);

  const centerOnDevice = () => {
    mapRef.current?.animateToRegion(MOCK_DEVICE_REGION, 450);
  };

  const centerOnUser = () => {
    if (!userLocation) {
      centerOnDevice();
      return;
    }

    const region: Region = {
      latitude: userLocation.coords.latitude,
      longitude: userLocation.coords.longitude,
      ...USER_LOCATION_DELTA,
    };
    mapRef.current?.animateToRegion(region, 450);
  };

  useImperativeHandle(ref, () => ({
    centerOnUser,
    centerOnDevice,
  }));

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.fallback, style]}>
        <Text style={styles.fallbackText}>Map is available on iOS and Android only.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { width, height }, style]}>
      {!isReady ? (
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading map…</Text>
        </View>
      ) : null}

      <MapView
        ref={mapRef}
        style={styles.map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={MOCK_DEVICE_REGION}
        mapPadding={{
          top: 0,
          right: 0,
          bottom: bottomPadding,
          left: 0,
        }}
        showsUserLocation={permissionGranted}
        showsMyLocationButton={false}
        toolbarEnabled={false}
        rotateEnabled={false}
        loadingEnabled
        onMapReady={() => setIsReady(true)}>
        <Marker
          coordinate={MOCK_DEVICE.coordinate}
          title={MOCK_DEVICE.name}
          description={MOCK_DEVICE.status}
          tracksViewChanges={false}>
          <View style={styles.deviceMarkerOuter}>
            <Text style={styles.deviceMarkerIcon}>🔑</Text>
          </View>
        </Marker>
      </MapView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#DDE4EA',
  },
  map: {
    ...StyleSheet.absoluteFill,
  },
  loading: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    backgroundColor: '#DDE4EA',
  },
  loadingText: {
    fontFamily: AppFontFamily.medium,
    color: HomeColors.subtitle,
  },
  deviceMarkerOuter: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: HomeColors.mapPin,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  deviceMarkerIcon: {
    fontSize: 22,
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E5E7EB',
    padding: 24,
  },
  fallbackText: {
    fontFamily: AppFontFamily.regular,
    color: HomeColors.subtitle,
    textAlign: 'center',
  },
});
