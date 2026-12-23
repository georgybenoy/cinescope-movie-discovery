# CineScope — Movie Discovery Application

CineScope is a responsive movie, series, and episode discovery application built with React, Vite, Tailwind CSS, React Router DOM, and the OMDb API. Explore curated titles, search the OMDb catalog with debounced queries and type filters, inspect full cast and production details, and maintain a persistent personal watchlist.

## Features

- **Home Showcase**: Cinematic featured title presentation with backdrop aura, interactive featured switcher, prominent search bar with quick suggestions, tabbed curated discovery collections, and recently explored history.
- **Discover Catalog**: Debounced live OMDb search synced with URL parameters (`?q=&type=&page=`), quick clear-search button, media-type filters (`All Titles`, `Movies`, `Series`, `Episodes`), pagination, loading skeletons, and graceful empty/error states.
- **Movie Details**: Full-plot details fetched by IMDb ID (`i=<imdbID>&plot=full`), large poster with automatic SVG fallback, IMDb rating & vote count, genres, director, cast, runtime, language, country, awards, and watchlist toggle.
- **Personal Watchlist**: Add and remove titles from any movie card or detail page, filter saved titles by media type, and persist data across refreshes using `localStorage`.
- **Resilient API Layer**: Reads `VITE_OMDB_API_KEY` from environment variables, prevents empty requests, deduplicates search results, caches responses per session in memory and `sessionStorage`, and surfaces clear messages for missing keys, invalid keys, rate limits, and network errors.

## Tech Stack

- **React 19** + **Vite 6** (JavaScript)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router DOM v7**
- **Lucide React**
- **OMDb API** (`https://www.omdbapi.com/`)
- **LocalStorage** & **SessionStorage**

## Application Routes

| Route | View | Description |
| --- | --- | --- |
| `/` | Home | Featured hero spotlight, search bar, curated collections, and recently explored titles |
| `/discover` | Discover | Debounced OMDb search, type filters, paginated poster grid, and empty/error handling |
| `/movie/:imdbID` | Movie Details | Full film/series metadata, cast, plot, and watchlist toggle |
| `/watchlist` | Watchlist | Saved personal watchlist with type filtering and persistent local storage |

## Project Structure

```text
cinescope-movie-discovery/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/
│   │   └── poster-fallback.svg          # Local SVG fallback for missing/broken posters
│   ├── components/
│   │   ├── Footer.jsx
│   │   ├── MovieCard.jsx
│   │   ├── MovieCardSkeleton.jsx
│   │   ├── Navbar.jsx
│   │   ├── Pagination.jsx
│   │   ├── PosterImage.jsx
│   │   ├── ScrollToTop.jsx
│   │   ├── SearchBar.jsx
│   │   └── StatusBanner.jsx
│   ├── context/
│   │   ├── RecentlyExploredContext.jsx
│   │   └── WatchlistContext.jsx
│   ├── hooks/
│   │   ├── useDebounce.js
│   │   └── useLocalStorage.js
│   ├── pages/
│   │   ├── DiscoverPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── MovieDetailsPage.jsx
│   │   ├── NotFoundPage.jsx
│   │   └── WatchlistPage.jsx
│   ├── services/
│   │   └── omdbApi.js                   # searchMovies, getMovieDetails, getCuratedMovies
│   ├── utils/
│   │   ├── curatedData.js
│   │   └── formatters.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── vercel.json                          # SPA rewrite rules for client-side routes
└── vite.config.js
```

## Getting Started

### 1. Prerequisites

- **Node.js 18+** and **npm**
- An **OMDb API key** — request a free key at [omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx) and activate it via the confirmation email.

### 2. Clone & Install

```bash
git clone https://github.com/georgybenoy/cinescope-movie-discovery.git
cd cinescope-movie-discovery
npm install
```

### 3. Configure Environment Variables

Create a `.env` file from `.env.example`:

- **macOS / Linux / Git Bash**:
  ```bash
  cp .env.example .env
  ```
- **Windows PowerShell**:
  ```powershell
  Copy-Item .env.example .env
  ```

Open `.env` and paste **only your API key token** (not the full sample URL from the activation email):

```env
VITE_OMDB_API_KEY=your_omdb_api_key_here
```

> Never commit `.env` to version control. `.gitignore` already excludes `.env` and `.env*.local` files.

### 4. Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server with hot module replacement |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

## Deploying to GitHub Pages (GitHub Actions)

This repository includes [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) and `.env.production` so CineScope deploys publicly and works out of the box on GitHub Pages without extra configuration:

1. Go to **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Push to `main` (or trigger **Deploy CineScope to GitHub Pages** from the **Actions** tab).
3. *(Optional)* To override the bundled public OMDb key, add a repository secret named `VITE_OMDB_API_KEY` under **Settings → Secrets and variables → Actions**.

## Deploying to Vercel

This repository also includes [`vercel.json`](vercel.json) with SPA rewrite rules so direct navigation or page refreshes on routes like `/discover`, `/watchlist`, and `/movie/tt0372784` resolve cleanly without 404 errors.

1. Push your repository to GitHub, GitLab, or Bitbucket.
2. Import the project in [Vercel](https://vercel.com/).
3. *(Optional)* Add your own `VITE_OMDB_API_KEY` under **Project Settings → Environment Variables** to override `.env.production`.
4. Deploy using the Vite framework preset (`npm run build`, output directory `dist`).
