import { normalizeCoordinate, type Coordinate } from './coordinate';

/** `zoom` is on the MapLibre scale (512 px world tiles) for every map engine. */
export type Viewport = { center: Coordinate; zoom: number };

/** Naver's web map counts zoom on 256 px tiles, one level above MapLibre. */
export const NAVER_WEB_ZOOM_OFFSET = 1;

const WORLD_TILE_SIZE = 512;

/** The Naver app SDK reports the visible span, so its own zoom scale never matters here. */
export function zoomFromLongitudeSpan(span: number, widthPx: number): number {
  return Math.log2((360 * widthPx) / (WORLD_TILE_SIZE * span));
}

export function regionFromViewport({ center, zoom }: Viewport, widthPx: number, heightPx: number) {
  const degreesPerPx = 360 / (WORLD_TILE_SIZE * 2 ** zoom);
  const longitudeDelta = degreesPerPx * widthPx;
  const latitudeDelta = degreesPerPx * heightPx * Math.cos((center.latitude * Math.PI) / 180);
  return {
    // The Naver SDK takes the south-west corner of the region, not its centre.
    latitude: center.latitude - latitudeDelta / 2,
    longitude: center.longitude - longitudeDelta / 2,
    latitudeDelta,
    longitudeDelta,
  };
}

/** Pixels to the right of and below the centre of the map. */
export type ScreenOffset = { x: number; y: number };

/** Where a place shows on the screen. */
export function screenOffset({ center, zoom }: Viewport, place: Coordinate): ScreenOffset {
  const from = toWorldPx(center, zoom);
  const to = toWorldPx(place, zoom);
  return { x: to.x - from.x, y: to.y - from.y };
}

/** The viewport in which a place shows at this offset, clear of the panels over the map. */
export function viewportShowing(place: Coordinate, zoom: number, offset: ScreenOffset): Viewport {
  const { x, y } = toWorldPx(place, zoom);
  const size = WORLD_TILE_SIZE * 2 ** zoom;
  const mercatorY = Math.PI * (1 - (2 * (y - offset.y)) / size);
  return {
    center: normalizeCoordinate({
      latitude: (Math.atan(Math.sinh(mercatorY)) * 180) / Math.PI,
      longitude: ((x - offset.x) / size) * 360 - 180,
    }),
    zoom,
  };
}

function toWorldPx({ latitude, longitude }: Coordinate, zoom: number): ScreenOffset {
  const size = WORLD_TILE_SIZE * 2 ** zoom;
  const radians = (latitude * Math.PI) / 180;
  return {
    x: ((longitude + 180) / 360) * size,
    y: (0.5 - Math.asinh(Math.tan(radians)) / (2 * Math.PI)) * size,
  };
}
