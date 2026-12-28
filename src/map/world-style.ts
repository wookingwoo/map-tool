import type { StyleSpecification } from 'maplibre-gl';

import type { Locale } from '@/i18n/locales';

const STYLES = 'https://tiles.openfreemap.org/styles';

const loaded = new Map<string, Promise<StyleSpecification>>();

/** The OpenFreeMap style with its labels in the user's language. */
export async function loadWorldStyle(locale: Locale, dark: boolean): Promise<StyleSpecification> {
  const url = `${STYLES}/${dark ? 'dark' : 'liberty'}`;
  let style = loaded.get(url);
  if (!style) {
    style = fetch(url).then((response) => {
      if (!response.ok) throw new Error(`Map style answered ${response.status}`);
      return response.json() as Promise<StyleSpecification>;
    });
    loaded.set(url, style);
    style.catch(() => loaded.delete(url));
  }
  return localizeStyle(await style, locale);
}

/** Replaces every label that shows a name, and leaves house numbers, road shields and such. */
export function localizeStyle(style: StyleSpecification, locale: Locale): StyleSpecification {
  const localName = ['coalesce', ['get', `name:${locale}`], ['get', 'name']];
  return {
    ...style,
    layers: style.layers.map((layer) => {
      if (layer.type !== 'symbol') return layer;
      const text = JSON.stringify(layer.layout?.['text-field'] ?? null);
      if (!/"name|\{name/.test(text)) return layer;
      return { ...layer, layout: { ...layer.layout, 'text-field': localName } } as typeof layer;
    }),
  };
}
