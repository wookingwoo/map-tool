import {
  NaverMapMarkerOverlay,
  NaverMapView,
  type NaverMapViewRef,
} from '@mj-studio/react-native-naver-map';
import { useImperativeHandle, useRef } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';

import { regionFromViewport, zoomFromLongitudeSpan } from '@/geo/viewport';
import { PIN_SIZE } from '@/ui/theme';

import { Pin, UserDot, USER_DOT_SIZE } from './markers';
import type { EngineProps } from './types';

/** App version, drawn by the Naver Maps SDK. The map always fills the window. */
export function KoreaMap(props: EngineProps) {
  const { ref, initialViewport, locale, pin, userLocation, onPress, onViewportChange } = props;
  const map = useRef<NaverMapViewRef>(null);
  const { width, height } = useWindowDimensions();

  useImperativeHandle(ref, () => ({
    moveTo: (viewport) =>
      map.current?.animateRegionTo({
        ...regionFromViewport(viewport, width, height),
        duration: 700,
      }),
  }));

  return (
    <NaverMapView
      ref={map}
      style={StyleSheet.absoluteFill}
      locale={locale}
      initialRegion={regionFromViewport(initialViewport, width, height)}
      isShowZoomControls={false}
      isShowCompass={false}
      isRotateGesturesEnabled={false}
      isTiltGesturesEnabled={false}
      onTapMap={({ latitude, longitude }) => onPress({ latitude, longitude })}
      onTapSymbol={({ latitude, longitude }) => onPress({ latitude, longitude })}
      onCameraIdle={({ latitude, longitude, region }) =>
        onViewportChange({
          center: { latitude, longitude },
          zoom: zoomFromLongitudeSpan(region.longitudeDelta, width),
        })
      }
    >
      {userLocation && (
        <NaverMapMarkerOverlay
          {...userLocation}
          anchor={{ x: 0.5, y: 0.5 }}
          width={USER_DOT_SIZE}
          height={USER_DOT_SIZE}
        >
          <UserDot />
        </NaverMapMarkerOverlay>
      )}
      {pin && (
        <NaverMapMarkerOverlay {...pin} anchor={{ x: 0.5, y: 1 }} {...PIN_SIZE}>
          <Pin />
        </NaverMapMarkerOverlay>
      )}
    </NaverMapView>
  );
}
