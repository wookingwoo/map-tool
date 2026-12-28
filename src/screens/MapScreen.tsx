import { useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Coordinate } from '@/geo/coordinate';
import { screenOffset, viewportShowing, type Viewport } from '@/geo/viewport';
import { useLocale, useMessages } from '@/i18n/context';
import type { Locale } from '@/i18n/locales';
import { lookup } from '@/lookup/lookup';
import { MapView } from '@/map/MapView';
import type { MapHandle } from '@/map/types';
import { IconButton } from '@/ui/IconButton';
import { TextButton } from '@/ui/TextButton';
import { shadow, useColors, useIsDark, useIsWide } from '@/ui/theme';

import { findMe } from './find-me';
import { LanguageSwitch } from './LanguageSwitch';
import { ResultCard, type Selection } from './ResultCard';
import { SearchPanel } from './SearchPanel';

const PLACE_ZOOM = 16;
/** Closer than this, the map shows one area and searches start there. */
const AREA_ZOOM = 8;

const PANEL_WIDTH = 412;
/** About what the result card covers at the bottom of a phone. */
const CARD_HEIGHT = 420;
/** Where a phone shows the pin between the search box and the card, from the top. */
const PIN_HEIGHT = 0.3;

const world: Viewport = { center: { latitude: 25, longitude: 15 }, zoom: 1.6 };
const startingViews: Partial<Record<Locale, Viewport>> = {
  ko: { center: { latitude: 36.2, longitude: 127.9 }, zoom: 6 },
};

export function MapScreen() {
  const locale = useLocale();
  const { map: text } = useMessages();
  const colors = useColors();
  const dark = useIsDark();
  const wide = useIsWide();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  const [start, setStart] = useState(() => ({
    attempt: 0,
    viewport: startingViews[locale] ?? world,
  }));
  const viewport = useRef(start.viewport);
  const map = useRef<MapHandle>(null);
  const turn = useRef(0);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [userLocation, setUserLocation] = useState<Coordinate | null>(null);
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [mapFailed, setMapFailed] = useState(false);

  const select = async (coordinate: Coordinate, name: string | null = null) => {
    const mine = ++turn.current;
    setNotice(null);
    setSelection({ coordinate, name, address: 'loading' });
    const address = await lookup({ kind: 'reverse', coordinate, locale });
    if (mine === turn.current) setSelection({ coordinate, name, address });
  };

  const show = (coordinate: Coordinate, zoom: number) => {
    const offset = wide ? { x: PANEL_WIDTH / 2, y: 0 } : { x: 0, y: (PIN_HEIGHT - 0.5) * height };
    map.current?.moveTo(viewportShowing(coordinate, zoom, offset));
  };

  const goTo = (coordinate: Coordinate, name: string | null) => {
    show(coordinate, Math.max(PLACE_ZOOM, viewport.current.zoom));
    void select(coordinate, name);
  };

  const press = (coordinate: Coordinate) => {
    const { y } = screenOffset(viewport.current, coordinate);
    const underCard = !wide && height / 2 + y > height - CARD_HEIGHT;
    if (underCard) show(coordinate, viewport.current.zoom);
    void select(coordinate);
  };

  const close = () => {
    turn.current += 1;
    setSelection(null);
  };

  const locate = async () => {
    setLocating(true);
    setNotice(null);
    const found = await findMe();
    setLocating(false);
    if (found === 'denied') setNotice(text.locationDenied);
    else if (found === 'failed') setNotice(text.locationFailed);
    else {
      setUserLocation(found);
      show(found, Math.max(PLACE_ZOOM, viewport.current.zoom));
    }
  };

  const retry = () => {
    setMapFailed(false);
    setStart(({ attempt }) => ({ attempt: attempt + 1, viewport: viewport.current }));
  };

  const message = mapFailed ? text.failed : (notice ?? (selection ? null : text.hint));

  return (
    <View style={[styles.screen, { backgroundColor: colors.field }]}>
      <View style={StyleSheet.absoluteFill} role="region" aria-label={text.label}>
        <MapView
          key={start.attempt}
          ref={map}
          initialViewport={start.viewport}
          locale={locale}
          dark={dark}
          pin={selection?.coordinate ?? null}
          userLocation={userLocation}
          onPress={press}
          onViewportChange={(next) => {
            viewport.current = next;
          }}
          onFail={() => setMapFailed(true)}
          renderSwitch={(other, onSwitch) => (
            <View style={[styles.switch, { top: insets.top + (wide ? 12 : 136) }]}>
              <TextButton
                icon="layers"
                label={other === 'naver' ? text.useNaver : text.useWorld}
                onPress={onSwitch}
              />
            </View>
          )}
        />
      </View>

      <View
        pointerEvents="box-none"
        style={[
          styles.overlay,
          wide && styles.overlayWide,
          { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 40 },
        ]}
      >
        <SearchPanel
          getNear={() => (viewport.current.zoom >= AREA_ZOOM ? viewport.current.center : null)}
          onSelect={goTo}
        />

        <View pointerEvents="box-none" style={styles.actions}>
          <LanguageSwitch />
          <IconButton
            icon="locate"
            label={text.locate}
            variant="floating"
            disabled={locating}
            onPress={locate}
          />
        </View>

        <View aria-live="polite" pointerEvents="none">
          {message && (
            <Text
              style={[
                styles.message,
                shadow,
                { color: colors.text, backgroundColor: colors.surface },
              ]}
            >
              {message}
            </Text>
          )}
        </View>
        {mapFailed && <TextButton label={text.retry} onPress={retry} />}

        {!wide && <View pointerEvents="none" style={styles.spacer} />}
        {selection && <ResultCard selection={selection} onClose={close} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: 'hidden' },
  switch: { position: 'absolute', right: 12 },
  overlay: { ...StyleSheet.absoluteFill, gap: 12, paddingHorizontal: 12 },
  overlayWide: { right: 'auto', width: PANEL_WIDTH },
  spacer: { flexGrow: 1 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  message: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 11,
    fontSize: 14,
    lineHeight: 20,
  },
});
