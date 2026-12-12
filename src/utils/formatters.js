import fallbackPoster from '../assets/poster-fallback.svg';

/**
 * Returns a valid poster URL or the local fallback poster SVG when the API returns N/A or empty.
 * @param {string | undefined | null} poster
 * @returns {string}
 */
export function getPosterUrl(poster) {
  if (!poster || poster === 'N/A' || typeof poster !== 'string') {
    return fallbackPoster;
  }
  const trimmed = poster.trim();
  if (!trimmed || (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('/'))) {
    return fallbackPoster;
  }
  return trimmed;
}

/**
 * Checks whether an OMDb field contains meaningful data (not empty or "N/A").
 * @param {string | undefined | null} value
 * @returns {boolean}
 */
export function hasOmdbValue(value) {
  return Boolean(value && typeof value === 'string' && value.trim() !== '' && value.trim() !== 'N/A');
}

/**
 * Formats OMDb media type into a clean display label.
 * @param {string | undefined | null} type
 * @returns {string}
 */
export function formatMediaType(type) {
  if (!type || type === 'N/A') return 'Title';
  const normalized = type.toLowerCase();
  const labels = {
    movie: 'Movie',
    series: 'Series',
    episode: 'Episode',
  };
  return labels[normalized] || normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

/**
 * Splits a comma-separated OMDb string (such as Genre, Actors, Language) into an array.
 * @param {string | undefined | null} value
 * @returns {string[]}
 */
export function splitOmdbList(value) {
  if (!hasOmdbValue(value)) return [];
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * Calculates total pagination pages from OMDb totalResults (10 items per page).
 * @param {number} totalResults
 * @param {number} pageSize
 * @returns {number}
 */
export function calculateTotalPages(totalResults, pageSize = 10) {
  const count = Number(totalResults);
  if (!Number.isFinite(count) || count <= 0) return 0;
  return Math.ceil(count / pageSize);
}

export { fallbackPoster };
