import { isInKorea } from '@/geo/korea';

import type {
  LookupRequest,
  Outcome,
  OutcomeFor,
  Provider,
  ReverseRequest,
  SearchRequest,
} from './types';

export type Providers = { naver?: Provider; kakao?: Provider; geoapify?: Provider };

const HANGUL = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/;

/**
 * Each step is asked only if the steps before it found nothing. That keeps the small free
 * quota of the worldwide provider for places that the Korean ones do not cover.
 */
export async function runLookup<R extends LookupRequest>(
  request: R,
  providers: Providers,
): Promise<OutcomeFor<R>> {
  const outcome =
    request.kind === 'reverse'
      ? await reverse(request, providers)
      : await search(request, providers);
  return outcome as OutcomeFor<R>;
}

function reverse(request: ReverseRequest, { naver, geoapify }: Providers) {
  const steps = isInKorea(request.coordinate) ? [[naver], [geoapify]] : [[geoapify]];
  return firstWithItems(steps, (provider) => provider.reverse?.(request));
}

function search(request: SearchRequest, { naver, kakao, geoapify }: Providers) {
  const korea = [naver, kakao];
  const korean = request.near ? isInKorea(request.near) : HANGUL.test(request.query);
  const steps = korean ? [korea, [geoapify]] : [[geoapify], korea];
  return firstWithItems(steps, (provider) => provider.search?.(request));
}

async function firstWithItems<T>(
  steps: (Provider | undefined)[][],
  ask: (provider: Provider) => Promise<T[]> | undefined,
): Promise<Outcome<T>> {
  let answered = false;
  for (const step of steps) {
    const asked = step.flatMap((provider) => {
      const answer = provider && ask(provider);
      return answer ? [{ source: provider.source, answer }] : [];
    });
    const results = await Promise.allSettled(asked.map(({ answer }) => answer));

    const items: T[] = [];
    const sources: Provider['source'][] = [];
    results.forEach((result, index) => {
      if (result.status === 'rejected') return;
      answered = true;
      if (result.value.length === 0) return;
      items.push(...result.value);
      sources.push(asked[index].source);
    });
    if (items.length > 0) return { status: 'ok', items, sources };
  }
  return { status: answered ? 'empty' : 'unavailable' };
}
