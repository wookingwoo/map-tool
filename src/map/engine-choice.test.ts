import { canUseNaver, createMapState, mapReducer, type MapState } from './engine-choice';

const seoul = { latitude: 37.5665, longitude: 126.978 };
const tokyo = { latitude: 35.6762, longitude: 139.6503 };
const move = (state: MapState, center: typeof seoul, zoom: number) =>
  mapReducer(state, { type: 'moved', viewport: { center, zoom } });

it('starts on the world map and shows Naver up close in Korea', () => {
  let state = createMapState({ center: seoul, zoom: 6 }, true);
  expect(state.engine).toBe('world');
  state = move(state, seoul, 12);
  expect(state.engine).toBe('naver');
  state = move(state, tokyo, 12);
  expect(state.engine).toBe('world');
});

it('does not flip back and forth around the zoom where it switches', () => {
  let state = createMapState({ center: seoul, zoom: 9.1 }, true);
  expect(state.engine).toBe('naver');
  state = move(state, seoul, 8.6);
  expect(state.engine).toBe('naver');
  state = move(state, seoul, 7.9);
  expect(state.engine).toBe('world');
  state = move(state, seoul, 8.6);
  expect(state.engine).toBe('world');
});

it('keeps the map that the user picked until they leave Korea', () => {
  let state = createMapState({ center: seoul, zoom: 12 }, true);
  state = mapReducer(state, { type: 'preferred', engine: 'world' });
  expect(state.engine).toBe('world');
  state = move(state, seoul, 15);
  expect(state.engine).toBe('world');
  state = move(move(state, tokyo, 12), seoul, 12);
  expect(state.engine).toBe('naver');
});

it('stays on the world map when Naver has no key or refuses it', () => {
  expect(createMapState({ center: seoul, zoom: 12 }, false).engine).toBe('world');
  let state = createMapState({ center: seoul, zoom: 12 }, true);
  state = mapReducer(state, { type: 'naverFailed' });
  expect(state.engine).toBe('world');
  expect(canUseNaver(state)).toBe(false);
  expect(move(state, seoul, 14).engine).toBe('world');
});
