import type { GenerateMetadataFunction } from 'expo-server';
import { useEffect } from 'react';

import { parseBridgeCall, type BridgeMessage } from '@/lookup/bridge';
import { lookupInBrowser } from '@/lookup/browser';

declare global {
  interface Window {
    __maptoolLookup?: (raw: string) => void;
    ReactNativeWebView?: { postMessage(message: string): void };
  }
}

export const generateMetadata: GenerateMetadataFunction = () => ({
  title: 'Maptool',
  robots: { index: false, follow: false },
});

/**
 * An empty page that the apps open out of sight to look up addresses. It answers only a page
 * host that has injected ReactNativeWebView, so it does nothing in a normal browser.
 */
export default function Bridge() {
  useEffect(() => {
    const app = window.ReactNativeWebView;
    if (!app) return;
    const post = (message: BridgeMessage) => app.postMessage(JSON.stringify(message));

    window.__maptoolLookup = async (raw) => {
      const call = parseBridgeCall(raw);
      if (!call) return;
      const outcome = await lookupInBrowser(call.request).catch(
        () => ({ status: 'unavailable' }) as const,
      );
      post({ type: 'result', id: call.id, outcome });
    };
    post({ type: 'ready' });

    return () => {
      delete window.__maptoolLookup;
    };
  }, []);

  return null;
}
