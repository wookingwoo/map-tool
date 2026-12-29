import * as Location from 'expo-location';

import type { Coordinate } from '@/geo/coordinate';

/** The position is used on the device to move the map; it is not stored or sent to us. */
export async function findMe(): Promise<Coordinate | 'denied' | 'failed'> {
  try {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) return 'denied';
    const { coords } = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return { latitude: coords.latitude, longitude: coords.longitude };
  } catch {
    return 'failed';
  }
}
