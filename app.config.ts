import type { ExpoConfig } from 'expo/config';

const naverMapsClientId = process.env.EXPO_PUBLIC_NAVER_MAPS_CLIENT_ID ?? '';

/** Cannot be changed any more once the apps are in the stores. */
const APP_ID = 'com.wookingwoo.maptool';

const locationReason = 'Your location is used to show where you are on the map.';

const config: ExpoConfig = {
  name: 'Maptool',
  slug: 'maptool',
  scheme: 'maptool',
  version: '2.0.0',
  orientation: 'default',
  userInterfaceStyle: 'automatic',
  icon: './assets/icon.png',
  locales: { ko: './locales/ko.json', en: './locales/en.json' },
  ios: {
    bundleIdentifier: APP_ID,
    supportsTablet: true,
    infoPlist: {
      CFBundleAllowMixedLocalizations: true,
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    package: APP_ID,
    // Added by the project template; nothing here uses them.
    blockedPermissions: [
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
      'android.permission.SYSTEM_ALERT_WINDOW',
    ],
    adaptiveIcon: {
      backgroundColor: '#1B56AD',
      foregroundImage: './assets/android-foreground.png',
      monochromeImage: './assets/android-monochrome.png',
    },
  },
  web: { output: 'static', favicon: './assets/favicon.png' },
  plugins: [
    ['expo-router', { sitemap: false }],
    'expo-localization',
    [
      'expo-splash-screen',
      { image: './assets/splash.png', imageWidth: 96, backgroundColor: '#1B56AD' },
    ],
    [
      'expo-location',
      {
        locationWhenInUsePermission: locationReason,
        locationAlwaysPermission: false,
        locationAlwaysAndWhenInUsePermission: false,
      },
    ],
    '@maplibre/maplibre-react-native',
    ['@mj-studio/react-native-naver-map', { client_id: naverMapsClientId }],
    [
      'expo-build-properties',
      { android: { extraMavenRepos: ['https://repository.map.naver.com/archive/maven'] } },
    ],
  ],
  experiments: { typedRoutes: true, reactCompiler: true },
};

export default config;
