const OMDB_BASE_URL = 'https://www.omdbapi.com/';
const CACHE_PREFIX = 'cinescope_omdb_cache_v1_';
const memoryCache = new Map();

export class OmdbApiError extends Error {
  /**
   * @param {string} code
   * @param {string} message
   */
  constructor(code, message) {
    super(message);
    this.name = 'OmdbApiError';
    this.code = code;
  }
}

/**
 * Reads the OMDb API key from Vite environment variables.
 * Never hardcodes any fallback key.
 * @returns {string}
 */
export function getApiKey() {
  return (import.meta.env.VITE_OMDB_API_KEY || '').trim();
}

/**
 * Returns true when a non-placeholder OMDb API key is configured.
 * @returns {boolean}
 */
export function hasApiKey() {
  const key = getApiKey();
  return Boolean(key && key !== 'your_omdb_api_key_here');
}

function readCache(key) {
  if (memoryCache.has(key)) {
    return memoryCache.get(key);
  }
  try {
    const raw = sessionStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    memoryCache.set(key, parsed);
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(key, value) {
  memoryCache.set(key, value);
  try {
    sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore sessionStorage quota issues
  }
}

function mapOmdbErrorMessage(errorMessage = '') {
  const lower = errorMessage.toLowerCase();

  if (lower.includes('invalid api key') || lower.includes('no api key')) {
    return new OmdbApiError(
      'INVALID_KEY',
      'Invalid or inactive OMDb API key. Verify VITE_OMDB_API_KEY in your .env file and ensure the key has been activated via email.'
    );
  }

  if (lower.includes('request limit reached')) {
    return new OmdbApiError(
      'RATE_LIMIT',
      'Daily OMDb API request limit reached. Please try again later or upgrade your OMDb API key.'
    );
  }

  if (lower.includes('too many results')) {
    return new OmdbApiError(
      'TOO_MANY_RESULTS',
      'Too many matching titles. Enter a more specific title (at least 3 characters) to narrow your results.'
    );
  }

  if (lower.includes('movie not found') || lower.includes('incorrect imdb id')) {
    return new OmdbApiError('NOT_FOUND', errorMessage || 'No matching movie or series was found.');
  }

  return new OmdbApiError('API_ERROR', errorMessage || 'Unable to fetch data from OMDb right now.');
}

async function fetchFromOmdb(params, { signal } = {}) {
  if (!hasApiKey()) {
    throw new OmdbApiError(
      'MISSING_KEY',
      'OMDb API key is missing. Add VITE_OMDB_API_KEY to your .env file to enable live search and movie details.'
    );
  }

  const url = new URL(OMDB_BASE_URL);
  url.searchParams.set('apikey', getApiKey());
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      url.searchParams.set(k, String(v).trim());
    }
  });

  let response;
  try {
    response = await fetch(url.toString(), { signal });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw err;
    }
    throw new OmdbApiError(
      'NETWORK_ERROR',
      'Network error while connecting to OMDb. Check your internet connection and try again.'
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new OmdbApiError('API_ERROR', `Unexpected response from OMDb (HTTP ${response.status}).`);
  }

  if (!response.ok || data?.Response === 'False') {
    throw mapOmdbErrorMessage(data?.Error || `Request failed with status ${response.status}`);
  }

  return data;
}

/**
 * Deduplicates OMDb search items by imdbID while preserving order.
 */
function deduplicateMovies(items = []) {
  const seen = new Set();
  return items.filter((item) => {
    if (!item?.imdbID || seen.has(item.imdbID)) return false;
    seen.add(item.imdbID);
    return true;
  });
}

/**
 * Searches OMDb movies/series/episodes with pagination.
 * Prevents empty API requests.
 *
 * @param {object} options
 * @param {string} options.query
 * @param {string} [options.type] - '', 'movie', 'series', or 'episode'
 * @param {number} [options.page] - 1-based page number
 * @param {AbortSignal} [options.signal]
 * @returns {Promise<{ movies: Array, totalResults: number, page: number, totalPages: number }>}
 */
export async function searchMovies({ query, type = '', page = 1, signal } = {}) {
  const trimmedQuery = (query || '').trim();
  if (!trimmedQuery) {
    return {
      movies: [],
      totalResults: 0,
      page: 1,
      totalPages: 0,
    };
  }

  const validTypes = new Set(['movie', 'series', 'episode']);
  const normalizedType = validTypes.has(type) ? type : '';
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const cacheKey = `search:${trimmedQuery.toLowerCase()}:${normalizedType}:${safePage}`;

  const cached = readCache(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const data = await fetchFromOmdb(
      {
        s: trimmedQuery,
        type: normalizedType,
        page: safePage,
      },
      { signal }
    );

    const movies = deduplicateMovies(data.Search || []);
    const totalResults = Number.parseInt(data.totalResults, 10) || movies.length;
    const result = {
      movies,
      totalResults,
      page: safePage,
      totalPages: Math.ceil(totalResults / 10),
    };

    writeCache(cacheKey, result);
    return result;
  } catch (err) {
    if (err instanceof OmdbApiError && err.code === 'NOT_FOUND') {
      const emptyResult = {
        movies: [],
        totalResults: 0,
        page: safePage,
        totalPages: 0,
      };
      writeCache(cacheKey, emptyResult);
      return emptyResult;
    }
    throw err;
  }
}

/**
 * Fetches full movie details by IMDb ID.
 *
 * @param {string} imdbID
 * @param {object} [options]
 * @param {'short' | 'full'} [options.plot]
 * @param {AbortSignal} [options.signal]
 * @returns {Promise<object>}
 */
export async function getMovieDetails(imdbID, { plot = 'full', signal } = {}) {
  const cleanId = (imdbID || '').trim();
  if (!cleanId) {
    throw new OmdbApiError('NOT_FOUND', 'No IMDb ID was provided.');
  }

  const cacheKey = `details:${cleanId}:${plot}`;
  const cached = readCache(cacheKey);
  if (cached) {
    return cached;
  }

  const data = await fetchFromOmdb(
    {
      i: cleanId,
      plot,
    },
    { signal }
  );

  writeCache(cacheKey, data);
  return data;
}

/**
 * Fetches a list of curated IMDb IDs, tolerating individual failures while surfacing auth/limit errors.
 *
 * @param {string[]} imdbIds
 * @param {object} [options]
 * @param {AbortSignal} [options.signal]
 * @returns {Promise<{ movies: Array, error: OmdbApiError | null }>}
 */
export async function getCuratedMovies(imdbIds = [], { signal } = {}) {
  if (!imdbIds.length) {
    return { movies: [], error: null };
  }

  if (!hasApiKey()) {
    return {
      movies: [],
      error: new OmdbApiError(
        'MISSING_KEY',
        'OMDb API key is missing. Add VITE_OMDB_API_KEY to your .env file to load live featured and curated films.'
      ),
    };
  }

  const settled = await Promise.allSettled(
    imdbIds.map((id) => getMovieDetails(id, { plot: 'short', signal }))
  );

  const movies = [];
  let fatalError = null;

  for (const outcome of settled) {
    if (outcome.status === 'fulfilled') {
      movies.push(outcome.value);
    } else if (outcome.reason?.name !== 'AbortError') {
      const err = outcome.reason;
      if (err instanceof OmdbApiError && (err.code === 'INVALID_KEY' || err.code === 'RATE_LIMIT' || err.code === 'MISSING_KEY')) {
        fatalError = err;
      } else if (!fatalError) {
        fatalError = err;
      }
    }
  }

  return {
    movies,
    error: movies.length === 0 ? fatalError : null,
  };
}
