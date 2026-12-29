import { Redirect } from 'expo-router';

/** /bridge is a page of the website only. See bridge.web.tsx. */
export default function Bridge() {
  return <Redirect href="/" />;
}
