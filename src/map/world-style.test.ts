import type { StyleSpecification } from 'maplibre-gl';

import { adaptStyle } from './world-style';

const label = (id: string, text: unknown) => ({
  id,
  type: 'symbol',
  source: 'map',
  layout: { 'text-field': text, 'text-size': 12 },
});

const adapt = (...layers: object[]) =>
  adaptStyle({ version: 8, sources: {}, layers } as unknown as StyleSpecification, 'ko').layers;

it('translates names and falls back to what the style shows', () => {
  const bothScripts = ['case', ['has', 'name:nonlatin'], ['get', 'name:latin'], ['get', 'name']];
  const [city, country] = adapt(label('city', bothScripts), label('country', '{name:latin}'));
  expect(city.layout).toEqual({
    'text-field': ['coalesce', ['get', 'name:ko'], bothScripts],
    'text-size': 12,
  });
  expect(country.layout).toMatchObject({
    'text-field': ['coalesce', ['get', 'name:ko'], ['get', 'name']],
  });
});

it('leaves every other label and layer alone', () => {
  const layers = [
    { id: 'water', type: 'fill', source: 'map' },
    { id: 'arrow', type: 'symbol', source: 'map' },
    label('house', '{housenumber}'),
    label('road-number', ['to-string', ['get', 'ref']]),
  ];
  expect(adapt(...layers)).toEqual(layers);
});

it('draws buildings flat', () => {
  const [building] = adapt({
    id: 'building-3d',
    type: 'fill-extrusion',
    source: 'map',
    paint: { 'fill-extrusion-color': '#ccc', 'fill-extrusion-height': ['get', 'render_height'] },
  });
  expect(building.paint).toEqual({
    'fill-extrusion-color': '#ccc',
    'fill-extrusion-base': 0,
    'fill-extrusion-height': 0,
  });
});
