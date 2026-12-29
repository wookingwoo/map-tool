import type { LookupRequest, OutcomeFor } from './types';

/**
 * The apps keep our /bridge page open in a hidden web view and send it lookups, so that the
 * provider keys stay on our domain instead of being packed into the apps.
 *
 *   app  -> page: window.__maptoolLookup('{"id":1,"request":{...}}')
 *   page -> app:  {"type":"ready"} once, then {"type":"result","id":1,"outcome":{...}}
 */
export type BridgeCall = { id: number; request: LookupRequest };
export type BridgeMessage =
  { type: 'ready' } | { type: 'result'; id: number; outcome: OutcomeFor<LookupRequest> };

export function parseBridgeCall(raw: string): BridgeCall | null {
  const value = parseObject(raw);
  const request = value?.request as { kind?: unknown } | undefined;
  if (typeof value?.id !== 'number') return null;
  if (request?.kind !== 'reverse' && request?.kind !== 'search') return null;
  return value as BridgeCall;
}

export function parseBridgeMessage(raw: string): BridgeMessage | null {
  const value = parseObject(raw);
  if (value?.type === 'ready') return { type: 'ready' };
  if (value?.type !== 'result' || typeof value.id !== 'number') return null;
  const status = (value.outcome as { status?: unknown } | undefined)?.status;
  if (status !== 'ok' && status !== 'empty' && status !== 'unavailable') return null;
  return value as BridgeMessage;
}

/** Quotes twice: once as the message, once as a JavaScript string that cannot break out. */
export function toInjectedCall(call: BridgeCall): string {
  return `window.__maptoolLookup && window.__maptoolLookup(${JSON.stringify(JSON.stringify(call))}); true;`;
}

function parseObject(raw: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(raw);
    return value !== null && typeof value === 'object' ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

type Waiting = { call: BridgeCall; finish: (outcome: OutcomeFor<LookupRequest>) => void };
type Page = { inject: (script: string) => void; reload: () => void };

export class BridgeClient {
  private page: Page | null = null;
  private state: 'loading' | 'ready' | 'down' = 'loading';
  private nextId = 1;
  private readonly waiting = new Map<number, Waiting>();

  constructor(private readonly timeoutMs = 10_000) {}

  attach(page: Page): () => void {
    this.page = page;
    this.state = 'loading';
    return () => {
      this.page = null;
      this.giveUp();
    };
  }

  pageLoading(): void {
    this.state = 'loading';
  }

  /** The page could not load. The next request tries to load it again. */
  pageFailed(): void {
    this.state = 'down';
    this.giveUp();
  }

  receive(raw: string): void {
    const message = parseBridgeMessage(raw);
    if (message?.type === 'ready') {
      this.state = 'ready';
      for (const { call } of this.waiting.values()) this.page?.inject(toInjectedCall(call));
    } else if (message?.type === 'result') {
      this.waiting.get(message.id)?.finish(message.outcome);
    }
  }

  request<R extends LookupRequest>(request: R): Promise<OutcomeFor<R>> {
    const page = this.page;
    if (!page) return Promise.resolve({ status: 'unavailable' } as OutcomeFor<R>);

    const call: BridgeCall = { id: this.nextId++, request };
    return new Promise((resolve) => {
      const finish = (outcome: OutcomeFor<LookupRequest>) => {
        clearTimeout(timer);
        this.waiting.delete(call.id);
        resolve(outcome as OutcomeFor<R>);
      };
      const timer = setTimeout(() => finish({ status: 'unavailable' }), this.timeoutMs);
      this.waiting.set(call.id, { call, finish });

      if (this.state === 'ready') page.inject(toInjectedCall(call));
      if (this.state === 'down') {
        this.state = 'loading';
        page.reload();
      }
    });
  }

  private giveUp(): void {
    for (const { finish } of [...this.waiting.values()]) finish({ status: 'unavailable' });
  }
}
