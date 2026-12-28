import type { Coordinate } from '@/geo/coordinate';
import type { Locale } from '@/i18n/locales';

export type Source = 'naver' | 'kakao' | 'geoapify' | 'device';

export type AddressLine = { kind: 'road' | 'parcel' | 'english' | 'full'; text: string };

export type Place = {
  id: string;
  name: string;
  address: string | null;
  coordinate: Coordinate;
  source: Source;
};

export type ReverseRequest = { kind: 'reverse'; coordinate: Coordinate; locale: Locale };
export type SearchRequest = {
  kind: 'search';
  query: string;
  /** What the user is looking at, or null when the map shows too much to tell. */
  near: Coordinate | null;
  locale: Locale;
};
export type LookupRequest = ReverseRequest | SearchRequest;

/**
 * "empty": a provider answered that there is nothing.
 * "unavailable": no provider is set up for this place, or none of them answered.
 */
export type Outcome<T> =
  { status: 'ok'; items: T[]; sources: Source[] } | { status: 'empty' } | { status: 'unavailable' };

export type ReverseOutcome = Outcome<AddressLine>;
export type SearchOutcome = Outcome<Place>;

export type OutcomeFor<R extends LookupRequest> = R extends ReverseRequest
  ? ReverseOutcome
  : SearchOutcome;

export type Provider = {
  source: Source;
  reverse?: (request: ReverseRequest) => Promise<AddressLine[]>;
  search?: (request: SearchRequest) => Promise<Place[]>;
};
