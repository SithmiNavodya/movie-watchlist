import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { deleteMovie, extractErrorMessage, getMovies, updateMovie } from '../api/moviesApi';
import MovieCard from '../components/MovieCard';
import { EmptyState, ErrorState, LoadingState } from '../components/FeedbackStates';

export default function FavoritesPage({ refreshKey, onEditMovie }) {
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const loadFavorites = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMovies({ isFavorite: 'true' });
      setMovies(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load favorite movies.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites, refreshKey]);

  const handleToggleFavorite = async (movie) => {
    setActionError('');
    try {
      await updateMovie(movie.id, { isFavorite: !movie.isFavorite });
      setMovies((prev) => prev.filter((m) => m.id !== movie.id));
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to update favorite status.'));
    }
  };

  const handleDelete = async (movie) => {
    if (!window.confirm(`Delete "${movie.title}" from your collection?`)) return;
    setActionError('');
    try {
      await deleteMovie(movie.id);
      await loadFavorites();
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to delete movie.'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-main">
          Favorites
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Your top standout movies ({movies.length} {movies.length === 1 ? 'favorite' : 'favorites'}).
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
        <LoadingState label="Loading favorite movies..." />
      ) : error ? (
        <ErrorState title="Could not load favorites" message={error} onRetry={loadFavorites} />
      ) : movies.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favorite movies yet"
          description="Click the heart icon on any movie card or details page to save your all-time favorites here."
          actionLabel="Browse all movies"
          onAction={() => navigate('/movies')}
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
            />
          ))}
        </div>
      )}
    </div>
  );
}
