import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MessageSquareText } from 'lucide-react';
import { deleteMovie, extractErrorMessage, getMovies, updateMovie } from '../api/moviesApi';
import MovieCard from '../components/MovieCard';
import { EmptyState, ErrorState, LoadingState } from '../components/FeedbackStates';

export default function WatchedPage({ refreshKey, onAddMovie, onEditMovie }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const loadWatched = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMovies({ status: 'WATCHED' });
      const sorted = [...data].sort((a, b) => {
        const dateA = a.watchedDate ? new Date(a.watchedDate).getTime() : 0;
        const dateB = b.watchedDate ? new Date(b.watchedDate).getTime() : 0;
        if (dateB !== dateA) return dateB - dateA;
        return new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime();
      });
      setMovies(sorted);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load watched movies.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWatched();
  }, [loadWatched, refreshKey]);

  const handleToggleFavorite = async (movie) => {
    setActionError('');
    try {
      const updated = await updateMovie(movie.id, { isFavorite: !movie.isFavorite });
      setMovies((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to update favorite status.'));
    }
  };

  const handleDelete = async (movie) => {
    if (!window.confirm(`Delete "${movie.title}" from your collection?`)) return;
    setActionError('');
    try {
      await deleteMovie(movie.id);
      await loadWatched();
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to delete movie.'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-main">
          Watched
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Your completed movie history, personal ratings, and reviews ({movies.length}{' '}
          {movies.length === 1 ? 'title' : 'titles'}).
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

      {loading ? (
        <LoadingState label="Loading watched movies..." />
      ) : error ? (
        <ErrorState title="Could not load watched movies" message={error} onRetry={loadWatched} />
      ) : movies.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No watched movies yet"
          description="Mark movies as watched from your watchlist or add a completed movie to record its completion date, rating, and review."
          actionLabel="+ Add movie"
          onAction={onAddMovie}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onToggleFavorite={handleToggleFavorite}
              onEdit={onEditMovie}
              onDelete={handleDelete}
              footer={
                movie.review ? (
                  <p className="text-xs text-slate-300 line-clamp-2 flex items-start gap-1.5">
                    <MessageSquareText
                      className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{movie.review}</span>
                  </p>
                ) : (
                  <Link
                    to={`/movies/${movie.id}`}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-rating transition-colors"
                  >
                    <MessageSquareText className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add rating or review →</span>
                  </Link>
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
