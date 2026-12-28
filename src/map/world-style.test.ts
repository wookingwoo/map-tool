import type { StyleSpecification } from 'maplibre-gl';

import { localizeStyle } from './world-style';

const label = (id: string, text: unknown) => ({
  id,
  type: 'symbol',
  source: 'map',
  layout: { 'text-field': text, 'text-size': 12 },
});

it('translates names and leaves every other label alone', () => {
  const style = {
    version: 8,
    sources: {},
    layers: [
      { id: 'water', type: 'fill', source: 'map' },
      label('city', ['case', ['has', 'name:nonlatin'], ['get', 'name:latin'], ['get', 'name_en']]),
      label('country', '{name:latin}'),
      label('house', '{housenumber}'),
      label('road-shield', ['to-string', ['get', 'ref']]),
    ],
  } as unknown as StyleSpecification;

  const text = localizeStyle(style, 'ko').layers.map(
    (layer) => (layer.layout as Record<string, unknown> | undefined)?.['text-field'],
  );
  const korean = ['coalesce', ['get', 'name:ko'], ['get', 'name']];
  expect(text).toEqual([undefined, korean, korean, '{housenumber}', ['to-string', ['get', 'ref']]]);
});
