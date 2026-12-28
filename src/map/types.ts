import type { Ref } from 'react';

import type { Coordinate } from '@/geo/coordinate';
import type { Viewport } from '@/geo/viewport';
import type { Locale } from '@/i18n/locales';

export type MapHandle = { moveTo(viewport: Viewport): void };

/** What the screen needs from a map. Every engine implements exactly this. */
export type EngineProps = {
  ref?: Ref<MapHandle>;
  initialViewport: Viewport;
  locale: Locale;
  dark: boolean;
  pin: Coordinate | null;
  userLocation: Coordinate | null;
  onPress: (coordinate: Coordinate) => void;
  /** Called when the map has come to rest. */
  onViewportChange: (viewport: Viewport) => void;
  onFail: () => void;
};
