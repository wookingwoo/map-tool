import type { Coordinate } from './coordinate';

/**
 * Rough outline of South Korea as [longitude, latitude], used to decide which map and
 * which address provider to use. It is not a border: it runs through the sea around the
 * islands and follows the northern line only closely enough for that choice.
 */
const OUTLINE: readonly (readonly [number, number])[] = [
  [124.4, 38.02],
  [124.85, 38.02],
  [125.1, 37.74],
  [126.05, 37.74],
  [126.2, 37.84],
  [126.62, 37.84],
  [126.66, 37.96],
  [126.75, 37.99],
  [126.9, 38.12],
  [127.1, 38.29],
  [127.6, 38.33],
  [128.05, 38.32],
  [128.3, 38.45],
  [128.35, 38.62],
  [128.8, 38.62],
  [130.8, 38.0],
  [132.2, 37.5],
  [132.2, 36.9],
  [130.3, 36.0],
  [129.75, 35.3],
  [129.2, 34.9],
  [128.95, 34.4],
  [127.6, 33.7],
  [127.2, 33.0],
  [126.0, 32.9],
  [124.8, 33.8],
  [124.4, 36.5],
];

export function isInKorea({ latitude, longitude }: Coordinate): boolean {
  let inside = false;
  for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
    const [xi, yi] = OUTLINE[i];
    const [xj, yj] = OUTLINE[j];
    const crosses = yi > latitude !== yj > latitude;
    if (crosses && longitude < ((xj - xi) * (latitude - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
