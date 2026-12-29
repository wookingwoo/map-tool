export type Coordinate = { latitude: number; longitude: number };

export function isValidCoordinate({ latitude, longitude }: Coordinate): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180
  );
}

/** Brings a longitude from a wrapped world map back into -180..180. */
export function normalizeCoordinate({ latitude, longitude }: Coordinate): Coordinate {
  const wrapped = ((((longitude + 180) % 360) + 360) % 360) - 180;
  return { latitude: Math.max(-90, Math.min(90, latitude)), longitude: wrapped };
}

export function formatDecimal({ latitude, longitude }: Coordinate): string {
  return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
}

export function formatDms({ latitude, longitude }: Coordinate): string {
  return `${toDms(latitude, 'N', 'S')} ${toDms(longitude, 'E', 'W')}`;
}

function toDms(value: number, positive: string, negative: string): string {
  // Round once, in tenths of a second, so that 59.96" never shows as 60.0".
  const tenths = Math.round(Math.abs(value) * 36000);
  const degrees = Math.floor(tenths / 36000);
  const minutes = Math.floor((tenths % 36000) / 600);
  const seconds = ((tenths % 600) / 10).toFixed(1);
  return `${degrees}°${minutes}'${seconds}"${value < 0 ? negative : positive}`;
}

type Part = { value: number; axis: 'latitude' | 'longitude' | null };

const NUMBER = String.raw`\d+(?:\.\d+)?`;
const PART = new RegExp(
  String.raw`^([NSEW])?\s*([+-]?${NUMBER})\s*°?\s*(?:(${NUMBER})\s*['′’]\s*)?(?:(${NUMBER})\s*(?:["″”]|'')\s*)?([NSEW])?$`,
  'i',
);

/**
 * Reads coordinates that people paste into the search box:
 * "37.5665, 126.978", "37.5665 126.978", "N37.5 E127", `37°33'59.4"N 126°58'40.8"E`.
 * Returns null for anything else, so that it can be searched as text.
 */
export function parseCoordinate(input: string): Coordinate | null {
  const text = input
    .trim()
    .replace(/^\((.*)\)$/, '$1')
    .trim();
  const pair = splitPair(text);
  if (!pair) return null;

  const first = parsePart(pair[0]);
  const second = parsePart(pair[1]);
  if (!first || !second) return null;

  let latitude = first;
  let longitude = second;
  if (first.axis || second.axis) {
    if (first.axis === second.axis) return null;
    if (first.axis === 'longitude' || second.axis === 'latitude') {
      [latitude, longitude] = [second, first];
    }
  } else if (Math.abs(first.value) > 90 && Math.abs(second.value) <= 90) {
    // "126.978, 37.5665": only one order can be valid.
    [latitude, longitude] = [second, first];
  }

  const coordinate = { latitude: latitude.value, longitude: longitude.value };
  return isValidCoordinate(coordinate) ? coordinate : null;
}

function splitPair(text: string): [string, string] | null {
  const byComma = text.split(/\s*[,;/]\s*/);
  if (byComma.length === 2) return [byComma[0], byComma[1]];
  if (byComma.length > 2) return null;

  const bySuffix = text.match(/^(.*\d.*?[NSEW])\s+(.*\d.*[NSEW])$/i);
  if (bySuffix) return [bySuffix[1], bySuffix[2]];

  const byPrefix = text.match(/^([NSEW].*\d\S*)\s+([NSEW].*\d.*)$/i);
  if (byPrefix) return [byPrefix[1], byPrefix[2]];

  const bySpace = text.split(/\s+/);
  return bySpace.length === 2 ? [bySpace[0], bySpace[1]] : null;
}

function parsePart(text: string): Part | null {
  const match = text.trim().match(PART);
  if (!match) return null;
  const [, prefix, degreesText, minutesText, secondsText, suffix] = match;
  if (prefix && suffix) return null;

  const minutes = Number(minutesText ?? 0);
  const seconds = Number(secondsText ?? 0);
  if (minutes >= 60 || seconds >= 60) return null;

  const letter = (prefix ?? suffix)?.toUpperCase();
  const negative = degreesText.startsWith('-') || letter === 'S' || letter === 'W';
  if (letter && /^[+-]/.test(degreesText)) return null;

  const magnitude = Math.abs(Number(degreesText)) + minutes / 60 + seconds / 3600;
  return {
    value: negative ? -magnitude : magnitude,
    axis: letter ? (letter === 'N' || letter === 'S' ? 'latitude' : 'longitude') : null,
  };
}
