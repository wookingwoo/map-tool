import { useImperativeHandle, useReducer, useRef } from 'react';

import { env } from '@/config/env';
import type { Viewport } from '@/geo/viewport';

import { canUseNaver, createMapState, mapReducer, type Engine } from './engine-choice';
import { KoreaMap } from './KoreaMap';
import type { EngineProps, MapHandle } from './types';
import { WorldMap } from './WorldMap';

type Props = Omit<EngineProps, 'onFail'> & {
  onFail: () => void;
  /** Draws the button that switches maps, when there is a second map to switch to. */
  renderSwitch: (other: Engine, onSwitch: () => void) => React.ReactNode;
};

/** Shows Naver's map up close in Korea and the world map everywhere else. */
export function MapView({
  ref,
  initialViewport,
  onViewportChange,
  onFail,
  renderSwitch,
  ...rest
}: Props) {
  const engineRef = useRef<MapHandle>(null);
  const [state, dispatch] = useReducer(mapReducer, null, () =>
    createMapState(initialViewport, env.naverMapsClientId !== ''),
  );

  const move = (viewport: Viewport) => {
    dispatch({ type: 'moved', viewport });
    onViewportChange(viewport);
  };

  useImperativeHandle(ref, () => ({
    moveTo: (viewport) => {
      const next = mapReducer(state, { type: 'moved', viewport });
      // A newly shown engine opens at the target; the current one travels there.
      if (next.engine === state.engine) engineRef.current?.moveTo(viewport);
      else move(viewport);
    },
  }));

  const EngineView = state.engine === 'naver' ? KoreaMap : WorldMap;
  const other: Engine = state.engine === 'naver' ? 'world' : 'naver';

  return (
    <>
      <EngineView
        key={state.engine}
        {...rest}
        ref={engineRef}
        initialViewport={state.viewport}
        onViewportChange={move}
        onFail={() => (state.engine === 'naver' ? dispatch({ type: 'naverFailed' }) : onFail())}
      />
      {canUseNaver(state) &&
        renderSwitch(other, () => dispatch({ type: 'preferred', engine: other }))}
    </>
  );
}
