import 'maplibre-gl/dist/maplibre-gl.css';

import type { Map as MapLibreMap, Marker } from 'maplibre-gl';
import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';

import { normalizeCoordinate, type Coordinate } from '@/geo/coordinate';

import { createPinElement, createUserElement } from './marker-elements';
import type { EngineProps } from './types';
import { loadWorldStyle } from './world-style';

type Loaded = { map: MapLibreMap; Marker: typeof Marker };

/** Website version. MapLibre is loaded on demand, so it does not hold up the first paint. */
export function WorldMap(props: EngineProps) {
  const { ref, initialViewport, locale, dark, pin, userLocation } = props;
  const container = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const press = useEffectEvent(props.onPress);
  const settle = useEffectEvent(props.onViewportChange);
  const fail = useEffectEvent(props.onFail);

  const start = useEffectEvent(async (signal: AbortSignal) => {
    const [maplibre, style] = await Promise.all([
      import('maplibre-gl'),
      loadWorldStyle(locale, dark),
    ]);
    if (signal.aborted || !container.current) return;

    // Metro does not bundle the worker; scripts/copy-map-worker.mjs puts it in public/.
    maplibre.setWorkerUrl(`/vendor/maplibre-gl-worker.js?v=${maplibre.getVersion()}`);
    const map = new maplibre.Map({
      container: container.current,
      style,
      center: toLngLat(initialViewport.center),
      zoom: initialViewport.zoom,
      attributionControl: { compact: true },
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
    });
    map.touchZoomRotate.disableRotation();
    map.on('click', ({ lngLat }) =>
      press(normalizeCoordinate({ latitude: lngLat.lat, longitude: lngLat.lng })),
    );
    map.on('moveend', () => {
      const { lat, lng } = map.getCenter();
      settle({
        center: normalizeCoordinate({ latitude: lat, longitude: lng }),
        zoom: map.getZoom(),
      });
    });
    signal.addEventListener('abort', () => map.remove());
    setLoaded({ map, Marker: maplibre.Marker });
  });

  useEffect(() => {
    const controller = new AbortController();
    start(controller.signal).catch(() => {
      if (!controller.signal.aborted) fail();
    });
    return () => controller.abort();
  }, []);

  const map = loaded?.map;
  useEffect(() => {
    if (!map) return;
    let current = true;
    loadWorldStyle(locale, dark).then(
      (style) => current && map.setStyle(style),
      () => {},
    );
    return () => {
      current = false;
    };
  }, [map, locale, dark]);

  useMarker(loaded, pin, createPinElement, 'bottom');
  useMarker(loaded, userLocation, createUserElement, 'center');

  useImperativeHandle(
    ref,
    () => ({
      moveTo: ({ center, zoom }) => map?.flyTo({ center: toLngLat(center), zoom, duration: 900 }),
    }),
    [map],
  );

  return <div ref={container} style={StyleSheet.absoluteFill as React.CSSProperties} />;
}

function useMarker(
  loaded: Loaded | null,
  at: Coordinate | null,
  createElement: () => HTMLElement,
  anchor: 'bottom' | 'center',
) {
  const latitude = at?.latitude;
  const longitude = at?.longitude;
  useEffect(() => {
    if (!loaded || latitude === undefined || longitude === undefined) return;
    const marker = new loaded.Marker({ element: createElement(), anchor })
      .setLngLat([longitude, latitude])
      .addTo(loaded.map);
    return () => {
      marker.remove();
    };
  }, [loaded, latitude, longitude, createElement, anchor]);
}

function toLngLat({ latitude, longitude }: Coordinate): [number, number] {
  return [longitude, latitude];
}
