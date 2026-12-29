import type { StyleSpecification } from 'maplibre-gl';
import {
  Camera,
  Map,
  Marker,
  type CameraRef,
  type MapProps,
} from '@maplibre/maplibre-react-native';
import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { normalizeCoordinate, type Coordinate } from '@/geo/coordinate';

import { Pin, UserDot } from './markers';
import type { EngineProps } from './types';
import { loadWorldStyle } from './world-style';

/** App version, drawn by MapLibre Native. */
export function WorldMap(props: EngineProps) {
  const { ref, initialViewport, locale, dark, pin, userLocation, onPress, onViewportChange } =
    props;
  const camera = useRef<CameraRef>(null);
  const [style, setStyle] = useState<StyleSpecification | null>(null);
  const fail = useEffectEvent(props.onFail);

  useEffect(() => {
    let current = true;
    loadWorldStyle(locale, dark).then(
      (next) => current && setStyle(next),
      () => current && fail(),
    );
    return () => {
      current = false;
    };
  }, [locale, dark]);

  useImperativeHandle(ref, () => ({
    moveTo: ({ center, zoom }) =>
      camera.current?.flyTo({ center: toLngLat(center), zoom, duration: 900 }),
  }));

  if (!style) return <View style={StyleSheet.absoluteFill} />;

  return (
    <Map
      style={StyleSheet.absoluteFill}
      // The same style format, typed by two versions of one package.
      mapStyle={style as MapProps['mapStyle']}
      touchRotate={false}
      touchPitch={false}
      onPress={({ nativeEvent }) => {
        const [longitude, latitude] = nativeEvent.lngLat;
        onPress(normalizeCoordinate({ latitude, longitude }));
      }}
      onRegionDidChange={({ nativeEvent }) => {
        const [longitude, latitude] = nativeEvent.center;
        onViewportChange({
          center: normalizeCoordinate({ latitude, longitude }),
          zoom: nativeEvent.zoom,
        });
      }}
    >
      <Camera
        ref={camera}
        initialViewState={{
          center: toLngLat(initialViewport.center),
          zoom: initialViewport.zoom,
        }}
      />
      {userLocation && (
        <Marker lngLat={toLngLat(userLocation)}>
          <UserDot />
        </Marker>
      )}
      {pin && (
        <Marker lngLat={toLngLat(pin)} anchor="bottom">
          <Pin />
        </Marker>
      )}
    </Map>
  );
}

function toLngLat({ latitude, longitude }: Coordinate): [number, number] {
  return [longitude, latitude];
}
