import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ScrollToTop from './components/ScrollToTop';
import { RecentlyExploredProvider } from './context/RecentlyExploredContext';
import { WatchlistProvider } from './context/WatchlistContext';
import DiscoverPage from './pages/DiscoverPage';
import HomePage from './pages/HomePage';
import MovieDetailsPage from './pages/MovieDetailsPage';
import NotFoundPage from './pages/NotFoundPage';
import WatchlistPage from './pages/WatchlistPage';

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <WatchlistProvider>
        <RecentlyExploredProvider>
          <ScrollToTop />
          <div className="flex min-h-screen flex-col bg-[#09090b] text-zinc-100">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/discover" element={<DiscoverPage />} />
                <Route path="/movie/:imdbID" element={<MovieDetailsPage />} />
                <Route path="/watchlist" element={<WatchlistPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </RecentlyExploredProvider>
      </WatchlistProvider>
    </BrowserRouter>
  );
}
