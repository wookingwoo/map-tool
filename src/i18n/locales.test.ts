import { defaultLocale, matchLocale } from './locales';

it.each([
  [['ko-KR', 'en-US'], 'ko'],
  [['fr-FR', 'ko'], 'ko'],
  [['EN_gb'], 'en'],
  [['fr'], defaultLocale],
  [[null, undefined], defaultLocale],
  [[], defaultLocale],
])('picks for %j', (preferred, expected) => {
  expect(matchLocale(preferred)).toBe(expected);
});
