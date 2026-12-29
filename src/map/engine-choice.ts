import { isInKorea } from '@/geo/korea';
import type { Viewport } from '@/geo/viewport';

export type Engine = 'world' | 'naver';

/** Naver opens from about city level, and stays open a little further out than that. */
const ENTER_ZOOM = 9;
const LEAVE_ZOOM = 8;

export type MapState = {
  engine: Engine;
  viewport: Viewport;
  /** Set when the user picks a map in Korea; kept until they leave Korea. */
  preferred: Engine | null;
  naverUsable: boolean;
};

export type MapAction =
  | { type: 'moved'; viewport: Viewport }
  | { type: 'preferred'; engine: Engine }
  | { type: 'naverFailed' };

export function createMapState(viewport: Viewport, naverUsable: boolean): MapState {
  return choose({ engine: 'world', viewport, preferred: null, naverUsable });
}

export function mapReducer(state: MapState, action: MapAction): MapState {
  switch (action.type) {
    case 'moved':
      return choose({ ...state, viewport: action.viewport });
    case 'preferred':
      return choose({ ...state, preferred: action.engine });
    case 'naverFailed':
      return choose({ ...state, naverUsable: false });
  }
}

/** Whether the switch between the two maps makes sense for what is on screen. */
export function canUseNaver({ naverUsable, viewport }: MapState): boolean {
  return naverUsable && isInKorea(viewport.center) && viewport.zoom >= LEAVE_ZOOM;
}

function choose(state: MapState): MapState {
  if (!isInKorea(state.viewport.center)) return { ...state, engine: 'world', preferred: null };
  if (!canUseNaver(state)) return { ...state, engine: 'world' };
  if (state.preferred) return { ...state, engine: state.preferred };
  const near = state.viewport.zoom >= (state.engine === 'naver' ? LEAVE_ZOOM : ENTER_ZOOM);
  return { ...state, engine: near ? 'naver' : 'world' };
}
