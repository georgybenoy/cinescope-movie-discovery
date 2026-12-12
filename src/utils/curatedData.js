export const FEATURED_MOVIE_IDS = [
  'tt0468569', // The Dark Knight
  'tt1375666', // Inception
  'tt0816692', // Interstellar
  'tt6751668', // Parasite
];

export const CURATED_COLLECTIONS = [
  {
    id: 'essentials',
    label: 'Essential Cinema',
    description: 'Acclaimed feature films that reward repeat viewings.',
    ids: ['tt0468569', 'tt1375666', 'tt0133093', 'tt0110912', 'tt6751668'],
  },
  {
    id: 'scifi',
    label: 'Sci-Fi Visions',
    description: 'Speculative worlds, vast scale, and unforgettable soundscapes.',
    ids: ['tt0816692', 'tt1160419', 'tt1856101', 'tt2543164', 'tt0083658'],
  },
  {
    id: 'series',
    label: 'Prestige Series',
    description: 'Serialized storytelling with cinema-grade craft.',
    ids: ['tt0903747', 'tt0944947', 'tt2861424', 'tt4574334', 'tt1190634'],
  },
];

export const POPULAR_SEARCHES = [
  'Batman',
  'Inception',
  'Dune',
  'Interstellar',
  'Spirited Away',
  'Breaking Bad',
  'Blade Runner',
  'The Matrix',
];

export const MEDIA_TYPE_FILTERS = [
  { value: '', label: 'All Titles' },
  { value: 'movie', label: 'Movies' },
  { value: 'series', label: 'Series' },
  { value: 'episode', label: 'Episodes' },
];
