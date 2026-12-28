import { env } from '@/config/env';
import { defaultLocale, type Locale } from '@/i18n/locales';

import { loadScriptOnce } from './load-script';

/** The parts of the Naver Maps web API v3 that we use. */
export type NaverLatLng = { lat(): number; lng(): number };
export type NaverMap = {
  getCenter(): NaverLatLng;
  getZoom(): number;
  morph(center: NaverLatLng, zoom: number): void;
  setSize(size: unknown): void;
  destroy(): void;
};
export type NaverMarker = {
  setMap(map: NaverMap | null): void;
  setPosition(at: NaverLatLng): void;
};
type NaverAddress = {
  roadAddress?: string;
  jibunAddress?: string;
  englishAddress?: string;
  x?: string;
  y?: string;
};
export type NaverMaps = {
  Map: new (element: HTMLElement, options: Record<string, unknown>) => NaverMap;
  Marker: new (options: Record<string, unknown>) => NaverMarker;
  LatLng: new (latitude: number, longitude: number) => NaverLatLng;
  Size: new (width: number, height: number) => unknown;
  Point: new (x: number, y: number) => unknown;
  Event: {
    addListener(target: unknown, name: string, listener: (event: never) => void): unknown;
  };
  Service: {
    Status: { OK: unknown };
    geocode(
      options: { query: string; coordinate?: string; count?: number },
      callback: (status: unknown, response: { v2: { addresses?: NaverAddress[] } }) => void,
    ): void;
    reverseGeocode(
      options: { coords: NaverLatLng; orders: string },
      callback: (
        status: unknown,
        response: { v2: { address?: { roadAddress?: string; jibunAddress?: string } } },
      ) => void,
    ): void;
  };
};

declare global {
  interface Window {
    naver?: { maps?: NaverMaps };
    navermap_authFailure?: () => void;
    __maptoolNaverReady?: () => void;
  }
}

let rejected = false;
const rejectionListeners = new Set<() => void>();

/** Naver reports a key that is not allowed on this domain only after the script has loaded. */
export function onNaverRejected(listener: () => void): () => void {
  if (rejected) listener();
  rejectionListeners.add(listener);
  return () => rejectionListeners.delete(listener);
}

let language: Locale = defaultLocale;

const load = loadScriptOnce<NaverMaps>((done) => {
  window.navermap_authFailure = () => {
    rejected = true;
    rejectionListeners.forEach((listener) => listener());
  };
  window.__maptoolNaverReady = () => {
    if (window.naver?.maps) done(window.naver.maps);
  };
  const params = new URLSearchParams({
    ncpKeyId: env.naverMapsClientId,
    submodules: 'geocoder',
    language,
    callback: '__maptoolNaverReady',
  });
  return `https://oapi.map.naver.com/openapi/v3/maps.js?${params}`;
});

/** The first caller sets the language for as long as the page is open. */
export async function loadNaverMaps(locale: Locale): Promise<NaverMaps> {
  language = locale;
  const maps = await load();
  if (rejected) throw new Error('Naver Maps rejected the client ID');
  return maps;
}
