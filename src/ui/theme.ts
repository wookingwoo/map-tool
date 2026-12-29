import { useSyncExternalStore } from 'react';
import { Appearance, Dimensions } from 'react-native';

/** The pin is the only thing in this colour, so that it is found at once on any map. */
export const accent = '#D9412B';
export const userBlue = '#1D6FE0';

export const PIN_SIZE = { width: 30, height: 40 };
export const PIN_PATH =
  'M15 1C7.3 1 1 7.2 1 14.9 1 25 15 39 15 39s14-14 14-24.1C29 7.2 22.7 1 15 1z';

const light = {
  surface: '#FFFFFF',
  field: '#F0F3F6',
  line: '#DCE2E8',
  text: '#16202E',
  muted: '#566273',
  primary: '#1B56AD',
  onPrimary: '#FFFFFF',
};

const dark: typeof light = {
  surface: '#171D26',
  field: '#232C38',
  line: '#303B49',
  text: '#EEF2F6',
  muted: '#A9B4C2',
  primary: '#8FBAFF',
  onPrimary: '#10203A',
};

/**
 * The website is rendered ahead of time, where neither the colour scheme nor the window size
 * is known. Both start from the same answer there and in the browser, then update.
 */
export function useIsDark(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const subscription = Appearance.addChangeListener(onChange);
      return () => subscription.remove();
    },
    () => Appearance.getColorScheme() === 'dark',
    () => false,
  );
}

export function useColors() {
  return useIsDark() ? dark : light;
}

const WIDE = 720;

export function useIsWide(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const subscription = Dimensions.addEventListener('change', onChange);
      return () => subscription.remove();
    },
    () => Dimensions.get('window').width >= WIDE,
    () => false,
  );
}

export const shadow = { boxShadow: '0 2px 10px rgba(15, 23, 36, 0.18)' };
