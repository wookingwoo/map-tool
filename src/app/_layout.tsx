import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { LookupBridge } from '@/lookup/LookupBridge';

export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="auto" />
      <LookupBridge />
    </>
  );
}
