import { useSyncExternalStore } from 'react';

const never = () => () => {};

/** False while the page still has to match the HTML that was rendered ahead of time. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}
