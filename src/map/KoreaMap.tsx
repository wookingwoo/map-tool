import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';

import type { Coordinate } from '@/geo/coordinate';
import { NAVER_WEB_ZOOM_OFFSET } from '@/geo/viewport';
import {
  loadNaverMaps,
  onNaverRejected,
  type NaverLatLng,
  type NaverMap,
  type NaverMaps,
} from '@/lookup/providers/naver-sdk';
import { PIN_SIZE } from '@/ui/theme';

import { pinHtml, userHtml } from './marker-elements';
import type { EngineProps } from './types';

type Loaded = { map: NaverMap; maps: NaverMaps };

const pinIcon = { html: pinHtml, x: PIN_SIZE.width / 2, y: PIN_SIZE.height };
const userIcon = { html: userHtml, x: 9, y: 9 };

/** Website version of the Naver map. */
export function KoreaMap(props: EngineProps) {
  const { ref, initialViewport, pin, userLocation } = props;
  const container = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const press = useEffectEvent(props.onPress);
  const settle = useEffectEvent(props.onViewportChange);
  const fail = useEffectEvent(props.onFail);

  const start = useEffectEvent(async (signal: AbortSignal) => {
    const maps = await loadNaverMaps(props.locale);
    const element = container.current;
    if (signal.aborted || !element) return;

    const { center, zoom } = initialViewport;
    const map = new maps.Map(element, {
      center: new maps.LatLng(center.latitude, center.longitude),
      zoom: Math.round(zoom + NAVER_WEB_ZOOM_OFFSET),
      mapDataControl: false,
      scaleControl: true,
    });
    maps.Event.addListener(map, 'click', ({ coord }: { coord: NaverLatLng }) =>
      press({ latitude: coord.lat(), longitude: coord.lng() }),
    );
    maps.Event.addListener(map, 'idle', () => {
      const at = map.getCenter();
      settle({
        center: { latitude: at.lat(), longitude: at.lng() },
        zoom: map.getZoom() - NAVER_WEB_ZOOM_OFFSET,
      });
    });

    // Naver keeps the size that the map was created with.
    const observer = new ResizeObserver(() =>
      map.setSize(new maps.Size(element.clientWidth, element.clientHeight)),
    );
    observer.observe(element);
    signal.addEventListener('abort', () => {
      observer.disconnect();
      map.destroy();
    });
    setLoaded({ map, maps });
  });

  useEffect(() => {
    const controller = new AbortController();
    const stopListening = onNaverRejected(() => fail());
    start(controller.signal).catch(() => {
      if (!controller.signal.aborted) fail();
    });
    return () => {
      stopListening();
      controller.abort();
    };
  }, []);

  useMarker(loaded, pin, pinIcon);
  useMarker(loaded, userLocation, userIcon);

  useImperativeHandle(
    ref,
    () => ({
      moveTo: ({ center, zoom }) => {
        if (!loaded) return;
        const { map, maps } = loaded;
        map.morph(
          new maps.LatLng(center.latitude, center.longitude),
          Math.round(zoom + NAVER_WEB_ZOOM_OFFSET),
        );
      },
    }),
    [loaded],
  );

  return <div ref={container} style={StyleSheet.absoluteFill as React.CSSProperties} />;
}

function useMarker(
  loaded: Loaded | null,
  at: Coordinate | null,
  icon: { html: string; x: number; y: number },
) {
  const latitude = at?.latitude;
  const longitude = at?.longitude;
  useEffect(() => {
    if (!loaded || latitude === undefined || longitude === undefined) return;
    const { map, maps } = loaded;
    const marker = new maps.Marker({
      map,
      position: new maps.LatLng(latitude, longitude),
      icon: { content: icon.html, anchor: new maps.Point(icon.x, icon.y) },
      clickable: false,
    });
    return () => marker.setMap(null);
  }, [loaded, latitude, longitude, icon]);
}
