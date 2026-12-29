import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { env } from '@/config/env';

import { bridgeClient } from './bridge-client';

const bridgeUrl = `${env.siteUrl}/bridge`;

/** Keeps our /bridge page loaded out of sight. See bridge.ts for the messages. */
export function LookupBridge() {
  const webView = useRef<WebView<object>>(null);

  useEffect(
    () =>
      bridgeClient.attach({
        inject: (script) => webView.current?.injectJavaScript(script),
        reload: () => webView.current?.reload(),
      }),
    [],
  );

  return (
    <View
      style={styles.hidden}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <WebView<object>
        ref={webView}
        source={{ uri: bridgeUrl }}
        originWhitelist={[env.siteUrl]}
        onLoadStart={() => bridgeClient.pageLoading()}
        onMessage={({ nativeEvent }) => bridgeClient.receive(nativeEvent.data)}
        onError={() => bridgeClient.pageFailed()}
        onHttpError={() => bridgeClient.pageFailed()}
        onContentProcessDidTerminate={() => webView.current?.reload()}
        onRenderProcessGone={() => webView.current?.reload()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hidden: { position: 'absolute', width: 1, height: 1, opacity: 0 },
});
