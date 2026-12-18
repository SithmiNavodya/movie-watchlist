import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, CheckCircle2, Film, Star } from 'lucide-react';
import {
  deleteMovie,
  extractErrorMessage,
  getMovies,
  getStatistics,
  updateMovie,
} from '../api/moviesApi';
import MovieCard from '../components/MovieCard';
import { EmptyState, ErrorState, LoadingState } from '../components/FeedbackStates';

export default function DashboardPage({ refreshKey, onAddMovie, onEditMovie }) {
  const [movies, setMovies] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [moviesData, statsData] = await Promise.all([getMovies(), getStatistics()]);
      setMovies(moviesData);
      setStats(statsData);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, refreshKey]);

  const handleToggleFavorite = async (movie) => {
    setActionError('');
    try {
      const updated = await updateMovie(movie.id, { isFavorite: !movie.isFavorite });
      setMovies((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      const statsData = await getStatistics();
      setStats(statsData);
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to update favorite status.'));
    }
  };

  const handleDelete = async (movie) => {
    if (!window.confirm(`Delete "${movie.title}" from your collection?`)) return;
    setActionError('');
    try {
      await deleteMovie(movie.id);
      await loadDashboard();
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to delete movie.'));
    }
  };

  if (loading) {
    return <LoadingState label="Loading your movie collection..." />;
  }

  if (error) {
    return <ErrorState title="Could not load dashboard" message={error} onRetry={loadDashboard} />;
  }

  const summary = stats?.summary || {
    totalMovies: movies.length,
    watchedCount: 0,
    watchlistCount: 0,
    averageRating: 0,
  };

  const recentMovies = movies.slice(0, 8);

  const summaryCards = [
    {
      label: 'Total movies',
      value: summary.totalMovies,
      icon: Film,
      accent: 'text-slate-200',
      to: '/movies',
    },
    {
      label: 'Watched',
      value: summary.watchedCount,
      icon: CheckCircle2,
      accent: 'text-emerald-400',
      to: '/watched',
    },
    {
      label: 'Watchlist',
      value: summary.watchlistCount,
      icon: Bookmark,
      accent: 'text-sky-400',
      to: '/watchlist',
    },
    {
      label: 'Average rating',
      value: summary.averageRating > 0 ? `${summary.averageRating} / 10` : '—',
      icon: Star,
      accent: 'text-rating',
      to: '/statistics',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-main">
          Your movie collection
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Overview of your watchlist, viewing progress, and recently added titles.
        </p>
      </div>

      {actionError && (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-red-950/60 border border-red-500/40 text-sm text-red-200"
        >
          {actionError}
        </div>
      )}

      {/* Summary Cards */}
      <section aria-label="Collection summary" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {summaryCards.map(({ label, value, icon: Icon, accent, to }) => (
          <Link
            key={label}
            to={to}
            className="bg-surface hover:bg-surface-hover border border-surface-border/70 rounded-xl p-5 transition-colors flex items-start justify-between gap-4"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
              <p className="text-3xl font-bold text-text-main mt-2">{value}</p>
            </div>
            <div className={`p-2.5 rounded-lg bg-background/70 ${accent}`}>
              <Icon className="w-5 h-5" aria-hidden="true" />
            </div>
          </Link>
        ))}
      </section>

      {/* Recently Added */}
      <section aria-label="Recently added movies" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg sm:text-xl font-semibold text-text-main">Recently added</h2>
          {movies.length > 0 && (
            <Link
              to="/movies"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        {recentMovies.length === 0 ? (
          <EmptyState
            title="Your movie collection is empty"
            description="Add movies you plan to watch, are currently watching, or have already completed to start tracking your viewing history."
            actionLabel="+ Add your first movie"
            onAction={onAddMovie}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {recentMovies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onToggleFavorite={handleToggleFavorite}
                onEdit={onEditMovie}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
