import { env } from '@/config/env';

import type { Provider } from '../types';
import { loadScriptOnce } from './load-script';

type KakaoPlace = {
  id: string;
  place_name: string;
  address_name: string;
  road_address_name: string;
  x: string;
  y: string;
};
type KakaoMaps = {
  load(callback: () => void): void;
  LatLng: new (latitude: number, longitude: number) => unknown;
  services: {
    Status: { OK: string; ZERO_RESULT: string; ERROR: string };
    Places: new () => {
      keywordSearch(
        query: string,
        callback: (places: KakaoPlace[], status: string) => void,
        options?: { size?: number },
      ): void;
    };
  };
};

declare global {
  interface Window {
    kakao?: { maps?: KakaoMaps };
  }
}

const TIMEOUT_MS = 8_000;

const loadSdk = loadScriptOnce<KakaoMaps>((done) => {
  const params = new URLSearchParams({
    appkey: env.kakaoJsKey,
    libraries: 'services',
    autoload: 'false',
  });
  const wait = setInterval(() => {
    const maps = window.kakao?.maps;
    if (!maps?.load) return;
    clearInterval(wait);
    maps.load(() => done(maps));
  }, 50);
  setTimeout(() => clearInterval(wait), 10_000);
  return `https://dapi.kakao.com/v2/maps/sdk.js?${params}`;
});

/** Kakao does not allow its results to be stored, on the device either. Never cache them. */
export const kakaoProvider: Provider = {
  source: 'kakao',

  async search({ query }) {
    const { services } = await loadSdk();
    const places = await new Promise<KakaoPlace[]>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Kakao timed out')), TIMEOUT_MS);
      new services.Places().keywordSearch(
        query,
        (found, status) => {
          clearTimeout(timer);
          if (status === services.Status.OK) resolve(found);
          else if (status === services.Status.ZERO_RESULT) resolve([]);
          else reject(new Error('Kakao returned an error'));
        },
        { size: 10 },
      );
    });
    return places.map((place) => ({
      id: `kakao-${place.id}`,
      name: place.place_name,
      address: place.road_address_name || place.address_name || null,
      coordinate: { latitude: Number(place.y), longitude: Number(place.x) },
      source: 'kakao' as const,
    }));
  },
};
