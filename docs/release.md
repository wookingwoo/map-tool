# 배포

## 1. 키 발급

`.env.example`의 이름으로 넣습니다. 이 값들은 웹페이지와 앱에 그대로 들어가므로 **네이버 Client Secret이나 카카오 REST API 키는 절대 넣지 않습니다.**

### 네이버 지도 (`EXPO_PUBLIC_NAVER_MAPS_CLIENT_ID`)

1. 네이버 클라우드 플랫폼 콘솔에서 Maps 애플리케이션을 등록합니다.
2. Dynamic Map, Geocoding, Reverse Geocoding을 선택합니다.
3. 웹 서비스 URL에 `https://maptool.wookingwoo.com`과 개발용 `http://localhost:8081`을 넣습니다.
4. 안드로이드 패키지 이름과 iOS 번들 ID에 `com.wookingwoo.maptool`을 넣습니다.
5. 사용량 한도를 무료 제공량 이하로 설정합니다. 무료 제공량은 대표 계정 하나에만 적용됩니다.

### 카카오 (`EXPO_PUBLIC_KAKAO_JS_KEY`)

1. Kakao Developers에서 앱의 JavaScript 키를 확인합니다.
2. JavaScript SDK 도메인에 위의 두 주소를 등록합니다.
3. 카카오맵 사용 설정을 켭니다.

### Geoapify (`EXPO_PUBLIC_GEOAPIFY_KEY`)

1. 프로젝트를 만들고 API 키를 발급합니다.
2. 허용 출처(Allowed origins)에 위의 두 주소를 등록합니다.

## 2. 웹사이트

```bash
npm run build:web
```

`dist/`를 정적 호스팅에 올립니다. 호스팅은 다음을 만족해야 합니다.

- `/ko` 요청에 `ko/index.html`을, `/bridge` 요청에 `bridge.html`을 보냅니다.
- 없는 주소에는 `+not-found.html`을 상태 코드 404로 보냅니다.
- 빌드할 때 1번의 환경 변수를 넣습니다.

> **`main`에 합치기 전에 배포 설정을 먼저 바꿔야 합니다.** 이전 버전은 저장소의 파일을 그대로 올렸지만, 이제는 빌드한 `dist/`를 올려야 합니다. 설정을 바꾸지 않고 `main`에 합치면 사이트가 열리지 않습니다.

## 3. 앱

앱은 `EXPO_PUBLIC_SITE_URL`의 `/bridge`로 주소를 조회합니다. **웹사이트를 먼저 배포하고 앱을 빌드합니다.**

1. Expo 계정을 만들고 `npx eas-cli init`과 `npx eas-cli build:configure`를 실행합니다.
2. EAS 환경 변수에 1번의 키를 넣습니다. `EXPO_PUBLIC_KAKAO_JS_KEY`와 `EXPO_PUBLIC_GEOAPIFY_KEY`는 앱에서 쓰지 않으므로 넣지 않습니다.
3. `npx eas-cli build --platform all`로 빌드합니다.
4. 실제 기기에서 확인한 뒤 `npx eas-cli submit`으로 스토어에 올립니다.

앱 ID `com.wookingwoo.maptool`은 스토어에 한 번 올리면 바꿀 수 없습니다. 바꾸려면 첫 출시 전에 `app.config.ts`와 네이버 콘솔을 함께 고칩니다.

## 4. 버전

`release/2.0.0`을 `dev`에서 만들고, `main`에 머지 커밋으로 합친 뒤 `v2.0.0` 태그를 붙이고 `dev`에도 합칩니다.
