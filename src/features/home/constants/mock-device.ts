export const MOCK_DEVICE = {
  id: "elisa-keys",
  name: "Dauda's phone",
  status: "Near you right now",
  coordinate: {
    latitude: 37.7672,
    longitude: -122.468,
  },
} as const;

export const MOCK_DEVICE_REGION = {
  ...MOCK_DEVICE.coordinate,
  latitudeDelta: 0.012,
  longitudeDelta: 0.012,
};

export const USER_LOCATION_DELTA = {
  latitudeDelta: 0.008,
  longitudeDelta: 0.008,
};
