import { env } from '@/config/env';

import { runLookup, type Providers } from './plan';
import { geoapifyProvider } from './providers/geoapify';
import { kakaoProvider } from './providers/kakao';
import { naverProvider } from './providers/naver';
import type { LookupRequest, OutcomeFor } from './types';

const providers: Providers = {
  naver: env.naverMapsClientId ? naverProvider : undefined,
  kakao: env.kakaoJsKey ? kakaoProvider : undefined,
  geoapify: env.geoapifyKey ? geoapifyProvider : undefined,
};

/**
 * Asks the address providers from a page on our own domain, which is what their keys are
 * restricted to. The website calls this directly; the apps reach it through /bridge.
 */
export function lookupInBrowser<R extends LookupRequest>(request: R): Promise<OutcomeFor<R>> {
  return runLookup(request, providers);
}
