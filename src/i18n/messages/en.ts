import type { Messages } from './ko';

export const en: Messages = {
  languageName: 'English',
  meta: {
    title: 'Maptool - Find any address or coordinates',
    description:
      'Tap the map to get the latitude, longitude and address of any place, then copy it. Covers Korea and the whole world.',
  },
  search: {
    placeholder: 'Search address, place or coordinates',
    submit: 'Search',
    clear: 'Clear',
    searching: 'Searching…',
    empty: 'No results. Check the address or place name and try again.',
    unavailable: 'Search is unavailable right now. You can still enter coordinates.',
  },
  map: {
    label: 'Map',
    hint: 'Tap the map to see its address and coordinates.',
    locate: 'Go to my location',
    locationDenied: 'Location access is off. Turn it on in your device settings.',
    locationFailed: 'Could not find your location. Try again in a moment.',
    useNaver: 'Show Naver map',
    useWorld: 'Show world map',
    failed: 'The map did not load. Check your internet connection.',
    retry: 'Try again',
  },
  result: {
    title: 'Selected location',
    decimal: 'Latitude, longitude',
    dms: 'Degrees, minutes, seconds',
    road: 'Road address',
    parcel: 'Parcel address',
    english: 'English address',
    full: 'Address',
    loading: 'Finding the address…',
    empty: 'There is no registered address at this location.',
    unavailable: 'The address is unavailable right now. The coordinates still work.',
    copy: 'Copy',
    copied: 'Copied',
    close: 'Close',
  },
  notFound: {
    title: 'Page not found',
    back: 'Go to the map',
  },
  sources: 'Data from',
};
