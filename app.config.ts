import type { ExpoConfig } from "expo/config";

import appJson from "./app.json";

const googleMapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

const config = appJson.expo as ExpoConfig;

export default (): ExpoConfig => ({
  ...config,
  plugins: [
    ...(config.plugins ?? []),
    [
      "react-native-maps",
      {
        androidGoogleMapsApiKey: googleMapsApiKey,
      },
    ],
  ],
});
