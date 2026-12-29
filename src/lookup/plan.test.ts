import { runLookup } from './plan';
import type { Place, Provider, Source } from './types';

const seoul = { latitude: 37.5665, longitude: 126.978 };
const paris = { latitude: 48.8566, longitude: 2.3522 };

const place = (source: Source): Place => ({
  id: source,
  name: source,
  address: null,
  coordinate: seoul,
  source,
});

function provider(source: Source, finds: boolean | 'fails') {
  const answer =
    <T>(item: T) =>
    async () => {
      if (finds === 'fails') throw new Error('down');
      return finds ? [item] : [];
    };
  return {
    source,
    reverse: jest.fn(answer({ kind: 'full' as const, text: source })),
    search: jest.fn(answer(place(source))),
  } satisfies Provider;
}

const reverseIn = (coordinate: typeof seoul) =>
  ({ kind: 'reverse', coordinate, locale: 'ko' }) as const;
const searchFor = (query: string, near: typeof seoul | null) =>
  ({ kind: 'search', query, near, locale: 'ko' }) as const;

it('asks only Naver for an address in Korea', async () => {
  const naver = provider('naver', true);
  const geoapify = provider('geoapify', true);
  const outcome = await runLookup(reverseIn(seoul), { naver, geoapify });
  expect(outcome).toMatchObject({ status: 'ok', sources: ['naver'] });
  expect(geoapify.reverse).not.toHaveBeenCalled();
});

it('asks only the worldwide provider for an address elsewhere', async () => {
  const naver = provider('naver', true);
  const geoapify = provider('geoapify', true);
  const outcome = await runLookup(reverseIn(paris), { naver, geoapify });
  expect(outcome).toMatchObject({ status: 'ok', sources: ['geoapify'] });
  expect(naver.reverse).not.toHaveBeenCalled();
});

it('puts Korean addresses and places together', async () => {
  const outcome = await runLookup(searchFor('강남역', null), {
    naver: provider('naver', true),
    kakao: provider('kakao', true),
    geoapify: provider('geoapify', true),
  });
  expect(outcome).toMatchObject({ status: 'ok', sources: ['naver', 'kakao'] });
});

it('searches first where the user is looking', async () => {
  const providers = {
    naver: provider('naver', true),
    kakao: provider('kakao', true),
    geoapify: provider('geoapify', true),
  };
  const sourcesFor = async (query: string, near: typeof seoul | null) =>
    (await runLookup(searchFor(query, near), providers)) as { sources: Source[] };
  expect((await sourcesFor('에펠탑', paris)).sources).toEqual(['geoapify']);
  expect((await sourcesFor('Gangnam', seoul)).sources).toEqual(['naver', 'kakao']);
  expect((await sourcesFor('Gangnam', null)).sources).toEqual(['geoapify']);
});

it('moves on when a provider is down', async () => {
  const outcome = await runLookup(searchFor('강남역', seoul), {
    naver: provider('naver', 'fails'),
    kakao: provider('kakao', 'fails'),
    geoapify: provider('geoapify', true),
  });
  expect(outcome).toMatchObject({ status: 'ok', sources: ['geoapify'] });
});

it('tells "nothing there" from "could not ask"', async () => {
  expect(await runLookup(reverseIn(paris), { geoapify: provider('geoapify', false) })).toEqual({
    status: 'empty',
  });
  expect(await runLookup(reverseIn(paris), { geoapify: provider('geoapify', 'fails') })).toEqual({
    status: 'unavailable',
  });
  expect(await runLookup(reverseIn(paris), {})).toEqual({ status: 'unavailable' });
});
