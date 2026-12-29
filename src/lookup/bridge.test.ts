import { BridgeClient, parseBridgeCall, toInjectedCall, type BridgeCall } from './bridge';

const request = {
  kind: 'search',
  query: `'"\\ </script> \u2028 강남역`,
  near: { latitude: 37.5, longitude: 127 },
  locale: 'ko',
} as const;

const ready = JSON.stringify({ type: 'ready' });
const result = (id: number) => JSON.stringify({ type: 'result', id, outcome: { status: 'empty' } });

function setUp(timeoutMs?: number) {
  const client = new BridgeClient(timeoutMs);
  const page = { inject: jest.fn<void, [string]>(), reload: jest.fn() };
  const detach = client.attach(page);
  return { client, page, detach };
}

it('carries any text into the page unchanged', () => {
  const received: (BridgeCall | null)[] = [];
  const page = { __maptoolLookup: (raw: string) => received.push(parseBridgeCall(raw)) };
  new Function('window', toInjectedCall({ id: 7, request }))(page);
  expect(received).toEqual([{ id: 7, request }]);
});

it('holds requests until the page is ready, then returns the matching answers', async () => {
  const { client, page } = setUp();
  const first = client.request(request);
  const second = client.request(request);
  expect(page.inject).not.toHaveBeenCalled();

  client.receive(ready);
  expect(page.inject).toHaveBeenCalledTimes(2);
  client.receive(JSON.stringify({ type: 'result', id: 2, outcome: { status: 'unavailable' } }));
  client.receive(result(1));
  expect(await first).toEqual({ status: 'empty' });
  expect(await second).toEqual({ status: 'unavailable' });
});

it('answers at once when the page cannot load, and reloads it for the next request', async () => {
  const { client, page } = setUp();
  const first = client.request(request);
  client.pageFailed();
  expect(await first).toEqual({ status: 'unavailable' });

  const second = client.request(request);
  expect(page.reload).toHaveBeenCalledTimes(1);
  client.pageLoading();
  client.receive(ready);
  client.receive(result(2));
  expect(await second).toEqual({ status: 'empty' });
});

it('gives up on an answer that never comes', async () => {
  const { client } = setUp(10);
  client.receive(ready);
  expect(await client.request(request)).toEqual({ status: 'unavailable' });
});

it('ignores messages it does not know', () => {
  const { client } = setUp();
  for (const raw of ['', 'null', '[]', '{"type":"result"}', '{"type":"other"}']) {
    expect(() => client.receive(raw)).not.toThrow();
  }
  expect(parseBridgeCall('{"id":1,"request":{"kind":"delete"}}')).toBeNull();
});
