import { isEnglish } from '../lib/language'

/** Public interface copy. Content managed by editors is localised separately. */
export function copy<IT extends string, EN extends string>(italian: IT, english: EN): IT | EN {
  return isEnglish() ? english : italian
}
