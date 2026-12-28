import {
  regionFromViewport,
  screenOffset,
  viewportShowing,
  zoomFromLongitudeSpan,
} from './viewport';

const viewport = { center: { latitude: 37.5665, longitude: 126.978 }, zoom: 14 };

it('keeps the zoom when a viewport becomes a region and back', () => {
  const region = regionFromViewport(viewport, 390, 844);
  expect(zoomFromLongitudeSpan(region.longitudeDelta, 390)).toBeCloseTo(14, 6);
});

it('describes the region by its south-west corner', () => {
  const region = regionFromViewport(viewport, 390, 844);
  expect(region.latitude).toBeLessThan(viewport.center.latitude);
  expect(region.longitude + region.longitudeDelta / 2).toBeCloseTo(viewport.center.longitude, 9);
});

it('moves the map so that a place shows where it was asked to', () => {
  const place = { latitude: -33.8568, longitude: 151.2153 };
  const { x, y } = screenOffset(viewportShowing(place, 16, { x: 206, y: -170 }), place);
  expect(x).toBeCloseTo(206, 3);
  expect(y).toBeCloseTo(-170, 3);
});
