import { formatDecimal, formatDms, normalizeCoordinate, parseCoordinate } from './coordinate';

const seoul = { latitude: 37.5665, longitude: 126.978 };

describe('parseCoordinate', () => {
  it.each([
    ['37.5665, 126.978'],
    ['37.5665 126.978'],
    ['126.978, 37.5665'],
    ['37.5665N, 126.978E'],
    ['N 37.5665, E 126.978'],
  ])('reads %s', (text) => {
    const found = parseCoordinate(text);
    expect(found?.latitude).toBeCloseTo(seoul.latitude, 6);
    expect(found?.longitude).toBeCloseTo(seoul.longitude, 6);
  });

  it('reads the south and the west as negative', () => {
    const found = parseCoordinate('22.9068S, 43.1729W');
    expect(found?.latitude).toBeCloseTo(-22.9068, 6);
    expect(found?.longitude).toBeCloseTo(-43.1729, 6);
  });

  it('reads back what formatDms writes', () => {
    for (const point of [seoul, { latitude: -33.8568, longitude: 151.2153 }]) {
      const found = parseCoordinate(formatDms(point));
      expect(found?.latitude).toBeCloseTo(point.latitude, 4);
      expect(found?.longitude).toBeCloseTo(point.longitude, 4);
    }
  });

  it.each([[''], ['Seoul'], ['37.5665'], ['95, 200'], ['테헤란로 152'], ['1 2 3']])(
    'leaves "%s" to the address search',
    (text) => expect(parseCoordinate(text)).toBeNull(),
  );
});

describe('formatting', () => {
  it('writes decimal degrees that can be pasted into the search box', () => {
    const found = parseCoordinate(formatDecimal(seoul));
    expect(found?.latitude).toBeCloseTo(seoul.latitude, 5);
  });

  it('never shows 60 seconds', () => {
    expect(formatDms({ latitude: 10.9999999, longitude: 20.9999999 })).not.toMatch(/60/);
  });
});

it('brings a longitude from a map that was dragged around the world back in range', () => {
  const { longitude } = normalizeCoordinate({ latitude: 0, longitude: 487 });
  expect(longitude).toBeCloseTo(127, 6);
});
