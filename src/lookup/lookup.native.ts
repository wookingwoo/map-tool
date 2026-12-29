import * as Location from 'expo-location';

import { bridgeClient } from './bridge-client';
import type { AddressLine, LookupRequest, OutcomeFor } from './types';

export async function lookup<R extends LookupRequest>(request: R): Promise<OutcomeFor<R>> {
  const outcome = await bridgeClient.request(request);
  if (outcome.status !== 'unavailable' || request.kind !== 'reverse') return outcome;

  const text = await askDevice(request.coordinate);
  if (!text) return outcome;
  const items: AddressLine[] = [{ kind: 'full', text }];
  return { status: 'ok', items, sources: ['device'] } as unknown as OutcomeFor<R>;
}

/** The phone's own geocoder needs no key. Android allows it only with location permission. */
async function askDevice(coordinate: { latitude: number; longitude: number }) {
  try {
    const [address] = await Location.reverseGeocodeAsync(coordinate);
    if (!address) return null;
    if (address.formattedAddress) return address.formattedAddress;
    const parts = [address.name, address.street, address.city, address.region, address.country];
    return [...new Set(parts.filter(Boolean))].join(', ') || null;
  } catch {
    return null;
  }
}
