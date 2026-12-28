import type { AddressLine, Provider } from '../types';
import { loadNaverMaps, type NaverMaps } from './naver-sdk';

const TIMEOUT_MS = 8_000;

export const naverProvider: Provider = {
  source: 'naver',

  async reverse({ coordinate, locale }) {
    const maps = await loadNaverMaps(locale);
    const coords = new maps.LatLng(coordinate.latitude, coordinate.longitude);
    const response = await call<{
      v2: { address?: { roadAddress?: string; jibunAddress?: string } };
    }>(maps, (callback) =>
      maps.Service.reverseGeocode({ coords, orders: 'addr,roadaddr' }, callback),
    );

    const { roadAddress: road, jibunAddress: parcel } = response.v2.address ?? {};
    const lines: AddressLine[] = [];
    if (road) lines.push({ kind: 'road', text: road });
    if (parcel) lines.push({ kind: 'parcel', text: parcel });

    const known = road || parcel;
    if (known) {
      // Only the address search returns English, and it is a bonus: ignore its failures.
      const [match] = await findAddresses(maps, known, 1).catch(() => []);
      if (match?.englishAddress) lines.push({ kind: 'english', text: match.englishAddress });
    }
    return lines;
  },

  async search({ query, near, locale }) {
    const maps = await loadNaverMaps(locale);
    const found = await findAddresses(
      maps,
      query,
      5,
      near ? `${near.longitude},${near.latitude}` : undefined,
    );
    return found.flatMap(({ roadAddress, jibunAddress, englishAddress, x, y }, index) => {
      const korean = roadAddress || jibunAddress;
      const name = (locale !== 'ko' && englishAddress) || korean;
      if (!name || !x || !y) return [];
      const other = locale === 'ko' ? roadAddress && jibunAddress : korean;
      return {
        id: `naver-${index}-${x},${y}`,
        name,
        address: other && other !== name ? other : null,
        coordinate: { latitude: Number(y), longitude: Number(x) },
        source: 'naver' as const,
      };
    });
  },
};

async function findAddresses(maps: NaverMaps, query: string, count: number, coordinate?: string) {
  const response = await call<{
    v2: {
      addresses?: {
        roadAddress?: string;
        jibunAddress?: string;
        englishAddress?: string;
        x?: string;
        y?: string;
      }[];
    };
  }>(maps, (callback) => maps.Service.geocode({ query, count, coordinate }, callback));
  return response.v2.addresses ?? [];
}

function call<T>(
  maps: NaverMaps,
  start: (callback: (status: unknown, response: T) => void) => void,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Naver timed out')), TIMEOUT_MS);
    start((status, response) => {
      clearTimeout(timer);
      if (status === maps.Service.Status.OK) resolve(response);
      else reject(new Error('Naver returned an error'));
    });
  });
}
