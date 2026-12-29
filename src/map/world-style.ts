import type { LayerSpecification, StyleSpecification } from 'maplibre-gl';

import type { Locale } from '@/i18n/locales';

const STYLES = 'https://tiles.openfreemap.org/styles';

const loaded = new Map<string, Promise<StyleSpecification>>();

/** The OpenFreeMap style, adapted to this app and the user's language. */
export async function loadWorldStyle(locale: Locale, dark: boolean): Promise<StyleSpecification> {
  const url = `${STYLES}/${dark ? 'fiord' : 'liberty'}`;
  let style = loaded.get(url);
  if (!style) {
    style = fetch(url).then((response) => {
      if (!response.ok) throw new Error(`Map style answered ${response.status}`);
      return response.json() as Promise<StyleSpecification>;
    });
    loaded.set(url, style);
    style.catch(() => loaded.delete(url));
  }
  return adaptStyle(await style, locale);
}

export function adaptStyle(style: StyleSpecification, locale: Locale): StyleSpecification {
  return { ...style, layers: style.layers.map((layer) => adaptLayer(layer, locale)) };
}

function adaptLayer(layer: LayerSpecification, locale: Locale): LayerSpecification {
  if (layer.type === 'fill-extrusion') {
    // Tall buildings lean over the streets, so a tap on a roof would give the wrong place.
    const flat = { 'fill-extrusion-base': 0, 'fill-extrusion-height': 0 };
    return { ...layer, paint: { ...layer.paint, ...flat } };
  }

  // Only labels with a name are translated: not house numbers, road numbers and such.
  const text: unknown = layer.type === 'symbol' ? layer.layout?.['text-field'] : null;
  if (!/"name|\{name/.test(JSON.stringify(text ?? null))) return layer;

  // Without a translation, the style's own label shows the name in Latin and local letters.
  const fallback = Array.isArray(text) ? text : ['get', 'name'];
  const translated = ['coalesce', ['get', `name:${locale}`], fallback];
  return {
    ...layer,
    layout: { ...layer.layout, 'text-field': translated },
  } as LayerSpecification;
}
