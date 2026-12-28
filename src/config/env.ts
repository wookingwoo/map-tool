/**
 * Every value here ends up in the public web page or app package.
 * Only keys that are restricted to our domain or app ID belong here,
 * never a secret such as the Naver Client Secret or the Kakao REST API key.
 */
export const env = {
  siteUrl: (process.env.EXPO_PUBLIC_SITE_URL || 'https://maptool.wookingwoo.com').replace(
    /\/+$/,
    '',
  ),
  naverMapsClientId: process.env.EXPO_PUBLIC_NAVER_MAPS_CLIENT_ID || '',
  kakaoJsKey: process.env.EXPO_PUBLIC_KAKAO_JS_KEY || '',
  geoapifyKey: process.env.EXPO_PUBLIC_GEOAPIFY_KEY || '',
};
