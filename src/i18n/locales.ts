import { en } from './messages/en';
import { ko, type Messages } from './messages/ko';

/**
 * To add a language, add its message file and one line here.
 * The compiler reports any text that the new file is missing.
 */
export const messages = { ko, en } satisfies Record<string, Messages>;

export type Locale = keyof typeof messages;

export const locales = Object.keys(messages) as Locale[];
export const defaultLocale: Locale = 'en';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && Object.hasOwn(messages, value);
}

/** Picks the first language of the user that we support, for example "ko-KR" -> "ko". */
export function matchLocale(preferred: readonly (string | null | undefined)[]): Locale {
  for (const tag of preferred) {
    const language = tag?.toLowerCase().split(/[-_]/)[0];
    if (isLocale(language)) return language;
  }
  return defaultLocale;
}
