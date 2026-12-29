import { env } from '@/config/env';

import type { Provider } from '../types';

type GeoapifyResult = {
  place_id?: string;
  name?: string;
  formatted?: string;
  address_line1?: string;
  address_line2?: string;
  lat?: number;
  lon?: number;
};

const TIMEOUT_MS = 8_000;

export const geoapifyProvider: Provider = {
  source: 'geoapify',

  async reverse({ coordinate, locale }) {
    const [result] = await request('reverse', {
      lat: String(coordinate.latitude),
      lon: String(coordinate.longitude),
      lang: locale,
    });
    return result?.formatted ? [{ kind: 'full', text: result.formatted }] : [];
  },

  async search({ query, near, locale }) {
    const results = await request('search', {
      text: query,
      lang: locale,
      limit: '8',
      ...(near && { bias: `proximity:${near.longitude},${near.latitude}` }),
    });
    return results.flatMap((result, index) => {
      const name = result.name || result.address_line1 || result.formatted;
      if (!name || result.lat === undefined || result.lon === undefined) return [];
      const address = result.formatted !== name ? result.formatted : result.address_line2;
      return {
        id: `geoapify-${result.place_id ?? index}`,
        name,
        address: address ?? null,
        coordinate: { latitude: result.lat, longitude: result.lon },
        source: 'geoapify' as const,
      };
    });
  },
};

async function request(path: 'reverse' | 'search', values: Record<string, string>) {
  const params = new URLSearchParams({ ...values, format: 'json', apiKey: env.geoapifyKey });
  const response = await fetch(`https://api.geoapify.com/v1/geocode/${path}?${params}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Geoapify answered ${response.status}`);
  const body = (await response.json()) as { results?: GeoapifyResult[] };
  return body.results ?? [];
}
