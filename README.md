# CineScope — Movie Discovery Application

CineScope is a responsive movie, series, and episode discovery application built with React, Vite, Tailwind CSS, React Router DOM, and the OMDb API. Explore curated titles, search the OMDb catalog with debounced queries and type filters, inspect full cast and production details, and maintain a persistent personal watchlist.

## Features

- **Home Showcase**: Cinematic featured title presentation with backdrop aura, prominent search bar, curated discovery collections, and recently explored history.
- **Discover Catalog**: Debounced live OMDb search, type filters (`All`, `Movies`, `Series`, `Episodes`), pagination, loading skeletons, and graceful empty/error states.
- **Movie Details**: Full synopsis, poster with automatic fallback, IMDb rating & vote count, genres, director, cast, runtime, language, country, awards, and watchlist toggle.
- **Personal Watchlist**: Add/remove titles from cards or detail pages, filter by media type, and persist across page refreshes via `localStorage`.
- **Resilient API Layer**: Reads `VITE_OMDB_API_KEY` from environment variables, prevents empty requests, caches responses per session, deduplicates results, and surfaces clear errors for missing keys, invalid keys, rate limits, and network issues.

## Tech Stack

- **React 19** + **Vite 6** (JavaScript)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router DOM v7**
- **Lucide React**
- **OMDb API** (`https://www.omdbapi.com/`)
- **LocalStorage** & **SessionStorage**

## Project Structure

```text
src/
├── assets/          # Local SVG fallback poster
├── components/      # Reusable UI & layout components (Navbar, MovieCard, SearchBar, Pagination, etc.)
├── context/         # WatchlistContext & RecentlyExploredContext
├── hooks/           # useDebounce & useLocalStorage hooks
├── pages/           # HomePage, DiscoverPage, MovieDetailsPage, WatchlistPage, NotFoundPage
├── services/        # OMDb API service layer (searchMovies, getMovieDetails, getCuratedMovies)
└── utils/           # Formatters and curated IMDb collections
```

## Getting Started

### 1. Prerequisites

- Node.js 18+ and npm
- An OMDb API key (request a free key at [omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx) and activate it via the confirmation email)

### 2. Installation

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and add your OMDb API key:

```bash
cp .env.example .env
```

```env
VITE_OMDB_API_KEY=your_omdb_api_key_here
```

### 4. Run Locally

```bash
npm run dev
```

### 5. Build for Production

```bash
npm run build
npm run preview
```

## Deploying to Vercel

This repository includes `vercel.json` with SPA rewrite rules so direct navigation or page refreshes on routes like `/discover`, `/watchlist`, and `/movie/tt0372784` work seamlessly.

1. Push your repository to GitHub/GitLab/Bitbucket.
2. Import the project in [Vercel](https://vercel.com/).
3. Add `VITE_OMDB_API_KEY` under **Project Settings → Environment Variables**.
4. Deploy with the default Vite build preset (`npm run build`, output directory `dist`).
