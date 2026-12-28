import { accent, PIN_PATH, PIN_SIZE, userBlue } from '@/ui/theme';

/** Markers for the two web maps, which take HTML instead of React components. */
export function createPinElement(): HTMLElement {
  return fromHtml(pinHtml);
}

export function createUserElement(): HTMLElement {
  return fromHtml(userHtml);
}

export const pinHtml = `<svg width="${PIN_SIZE.width}" height="${PIN_SIZE.height}" viewBox="0 0 30 40" aria-hidden="true" style="display:block;pointer-events:none"><path d="${PIN_PATH}" fill="${accent}" stroke="#fff" stroke-width="2"/><circle cx="15" cy="15" r="5" fill="#fff"/></svg>`;

export const userHtml = `<div aria-hidden="true" style="width:18px;height:18px;box-sizing:border-box;border-radius:50%;background:${userBlue};border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);pointer-events:none"></div>`;

function fromHtml(html: string): HTMLElement {
  const element = document.createElement('div');
  element.style.pointerEvents = 'none';
  element.innerHTML = html;
  return element;
}
