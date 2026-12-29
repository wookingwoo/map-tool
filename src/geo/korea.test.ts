import { isInKorea } from './korea';

it.each([
  ['Seoul', 37.5665, 126.978],
  ['Busan', 35.1796, 129.0756],
  ['Jeju', 33.4996, 126.5312],
  ['Marado', 33.1167, 126.2667],
  ['Gageodo', 34.0722, 125.1167],
  ['Ulleungdo', 37.4844, 130.9057],
  ['Dokdo', 37.2426, 131.8597],
  ['Baengnyeongdo', 37.9667, 124.7167],
  ['Panmunjom', 37.956, 126.677],
  ['Goseong', 38.3806, 128.4678],
])('%s is on the Naver map', (_name, latitude, longitude) => {
  expect(isInKorea({ latitude, longitude })).toBe(true);
});

it.each([
  ['Pyongyang', 39.0392, 125.7625],
  ['Kaesong', 37.9708, 126.5544],
  ['Tsushima', 34.2, 129.29],
  ['Fukuoka', 33.5902, 130.4017],
  ['Tokyo', 35.6762, 139.6503],
  ['Qingdao', 36.0671, 120.3826],
  ['Vladivostok', 43.1198, 131.8869],
])('%s is on the world map', (_name, latitude, longitude) => {
  expect(isInKorea({ latitude, longitude })).toBe(false);
});
